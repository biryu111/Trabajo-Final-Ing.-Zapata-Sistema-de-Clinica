# Bitácora de correcciones y mejoras

**Proyecto:** Sistema de Gestión Clínica
**Periodo documentado:** 6–7 de diciembre de 2026
**Repositorio:** `biryu111/Trabajo-Final-Ing.-Zapata-Sistema-de-Clinica`
**Rama revisada:** `main`

## Propósito y alcance

Este documento resume las correcciones trabajadas en esta conversación: la carga de Noticias y Banners, la lista de Sugerencias del panel administrativo, la eliminación y restauración de usuarios, las acciones masivas en Cambios Temporales y la actualización de los textos del Asistente IA para reflejar su acceso V.I.P.

Los cambios se realizaron sobre el código del repositorio local, no directamente sobre la página publicada. Los commits indicados como publicados se subieron a `main`, rama que activa los despliegues automáticos configurados para el frontend y el backend. La actualización más reciente de los textos del Asistente IA todavía está en el espacio local y no se ha enviado a producción.

## Resumen cronológico

### 1. Noticias y Banners mostraba una pantalla vacía

**Problema observado:** al entrar al panel de Noticias y Banners no se mostraba el contenido y la pantalla fallaba al procesar la respuesta.

**Causa encontrada:** la API devuelve una lista directa de noticias (`Noticia[]`), mientras que el frontend la trataba como una respuesta paginada con la propiedad `data`.

**Corrección:** se alinearon el tipo de la API y su consumo en la página, y se agregó una prueba de renderizado para la lista.

**Archivos principales:** [AdminNoticiasPage.tsx](../frontend/src/pages/admin/AdminNoticiasPage.tsx), [api.ts](../frontend/src/services/api.ts), [AdminNoticiasPage.spec.tsx](../frontend/src/pages/admin/AdminNoticiasPage.spec.tsx).

**Validación registrada:** build de frontend correcto y 68 pruebas frontend aprobadas. El lint no se pudo ejecutar en ese momento porque `eslint` no estaba disponible. La persona usuaria desplegó el arreglo y confirmó que funcionó.

**Commit publicado:** [`4282723` — fix: corregir carga de noticias admin](https://github.com/biryu111/Trabajo-Final-Ing.-Zapata-Sistema-de-Clinica/commit/4282723).

### 2. Las sugerencias no aparecían en el panel de administración

**Problema observado:** las sugerencias enviadas por pacientes no aparecían en la pestaña administrativa.

**Causas encontradas:** el frontend consultaba `/admin/sugerencias`, pero el backend exponía `/sugerencias/admin`; además, el frontend esperaba un objeto paginado y la API devuelve una lista directa. La carga de doctores para el filtro también podía impedir que se mostraran las sugerencias.

**Corrección:** se alinearon ruta y tipo de respuesta, se separaron las cargas para que un fallo en doctores no ocultara las sugerencias y se añadieron mensajes de error para fallos de carga.

**Archivos principales:** [AdminSugerenciasPage.tsx](../frontend/src/pages/admin/AdminSugerenciasPage.tsx), [api.ts](../frontend/src/services/api.ts), [AdminSugerenciasPage.spec.tsx](../frontend/src/pages/admin/AdminSugerenciasPage.spec.tsx), [api.spec.ts](../frontend/src/services/api.spec.ts).

**Validación registrada:** build correcto y 72 pruebas frontend aprobadas.

**Commit publicado:** [`f570bbf` — fix: mostrar sugerencias en panel admin](https://github.com/biryu111/Trabajo-Final-Ing.-Zapata-Sistema-de-Clinica/commit/f570bbf).

### 3. Eliminación lógica de usuarios y acción «Deshacer»

**Problema observado:** una cuenta eliminada seguía apareciendo en el listado y el intento de restaurarla podía fallar con un conflicto de estado.

**Causas encontradas:** el listado no excluía las cuentas con `eliminadoEn` establecido. Además, las fechas dentro de `estadoNuevo` se serializan como texto JSON, pero Prisma devuelve fechas como objetos `Date`; la comparación estricta entre ambos formatos no coincidía.

**Corrección:** el listado ahora excluye usuarios eliminados y la comparación de estados normaliza las fechas. La cuenta sigue eliminándose de forma lógica: deja de aparecer y no puede acceder, mientras se conserva la información relacionada para proteger el historial.

**Archivos principales:** [admin.service.ts](../backend/src/admin/admin.service.ts), [cambios-temporales.service.ts](../backend/src/cambios-temporales/cambios-temporales.service.ts), [admin-invariants.spec.ts](../backend/src/admin/admin-invariants.spec.ts), [api.ts](../frontend/src/services/api.ts).

**Validación registrada:** 22 pruebas del conjunto administrativo, build de backend y build de frontend aprobados.

**Commit publicado:** [`f46506d` — fix: corregir eliminación y reversión de usuarios](https://github.com/biryu111/Trabajo-Final-Ing.-Zapata-Sistema-de-Clinica/commit/f46506d).

### 4. Acciones masivas en Cambios Temporales

**Necesidad:** seleccionar varios registros para restaurarlos en lote o consolidar de inmediato los borrados lógicos de usuarios, sin esperar los 10 minutos.

**Implementación:**

- Se añadieron casillas por registro y la opción de seleccionar todos los cambios vigentes.
- «Restaurar automáticamente» procesa los registros del más reciente al más antiguo y muestra resultados parciales si alguno no se pudo restaurar.
- «Borrar definitivamente» solo se habilita cuando la selección contiene exclusivamente cambios vigentes `USUARIO_ELIMINADO`.
- La consolidación requiere el diálogo de confirmación existente con una espera de cinco segundos.
- El backend valida los IDs, el tipo y vigencia de los cambios y que cada cuenta siga en el estado eliminado esperado; también registra la acción en auditoría.
- Consolidar no borra físicamente la cuenta ni su historial. Hace expirar inmediatamente el cambio temporal, de modo que ya no se puede restaurar desde esta ventana.

**Archivos principales:** [AdminCambiosTemporalesPage.tsx](../frontend/src/pages/admin/AdminCambiosTemporalesPage.tsx), [AdminCambiosTemporalesPage.spec.tsx](../frontend/src/pages/admin/AdminCambiosTemporalesPage.spec.tsx), [admin.controller.ts](../backend/src/admin/admin.controller.ts), [admin.dto.ts](../backend/src/admin/admin.dto.ts), [cambios-temporales.service.ts](../backend/src/cambios-temporales/cambios-temporales.service.ts), [admin-invariants.spec.ts](../backend/src/admin/admin-invariants.spec.ts), [api.ts](../frontend/src/services/api.ts).

**Validación registrada:** suite completa de backend: 159 pruebas aprobadas; suite completa de frontend: 75 pruebas aprobadas; builds de ambos proyectos aprobados; `git diff --check` sin errores.

**Commit publicado:** [`e71cfbc` — fix: añadir acciones masivas a cambios temporales](https://github.com/biryu111/Trabajo-Final-Ing.-Zapata-Sistema-de-Clinica/commit/e71cfbc). La persona usuaria confirmó que la función desplegada funciona.

### 5. Texto del Asistente IA y acceso V.I.P.

**Aclaración de producto:** el asistente ya está implementado; el administrador habilita manualmente el acceso V.I.P. a ciertas cuentas. La pantalla anterior aún decía «Próximamente» y presentaba una maqueta de chat y un formulario «Avísame», lo que daba a entender que la función no existía.

**Actualización local realizada:**

- El menú principal, el menú móvil y el pie de página ya no muestran un candado junto al Asistente IA.
- La página del asistente explica que ya está disponible y que el acceso se habilita manualmente para usuarios V.I.P.
- A una persona autenticada sin acceso le indica que solicite al administrador la habilitación o renovación; a una visita sin sesión le ofrece iniciar sesión con una cuenta habilitada.
- Se retiraron la conversación simulada y el formulario «Avísame», que no notificaba realmente a nadie.
- Se actualizó el texto de la pregunta frecuente, la noticia alternativa del carrusel y el contenido de noticias del seed para no anunciar una disponibilidad futura.
- El seed reconoce el título anterior de la noticia del asistente y lo actualiza al volver a ejecutarse. No se ejecutó ningún seed contra producción; si el aviso antiguo sigue publicado, debe editarse desde Administración > Noticias o actualizarse con el procedimiento autorizado del proyecto.

**Archivos principales:** [AsistenteIaPage.tsx](../frontend/src/pages/public/AsistenteIaPage.tsx), [AsistenteIaPage.spec.tsx](../frontend/src/pages/public/AsistenteIaPage.spec.tsx), [Navbar.tsx](../frontend/src/components/Navbar.tsx), [Navbar.spec.tsx](../frontend/src/components/Navbar.spec.tsx), [Footer.tsx](../frontend/src/components/Footer.tsx), [LandingPage.tsx](../frontend/src/pages/public/LandingPage.tsx), [seed.ts](../backend/prisma/seed.ts).

**Validación de esta actualización:** 6 pruebas focalizadas del asistente y la navegación aprobadas; builds de frontend y backend aprobados.

**Estado de publicación:** todavía no se ha hecho commit ni push de esta actualización, así que no está desplegada.

## Captura compartida

La siguiente imagen es la captura previa al cambio del Asistente IA que se compartió con la última solicitud. Muestra los textos «Próximamente» y «Disponible por invitación», además de una conversación ilustrativa estática; no es una conversación real guardada por el asistente.

![Captura anterior del Asistente IA antes de actualizar la indicación de acceso V.I.P.](./evidencias/asistente-ia-antes.png)

Las capturas de los problemas anteriores de Noticias, Sugerencias y Usuarios no se encontraron entre los archivos disponibles en esta sesión; por eso esta bitácora incorpora la única imagen compartida que se pudo recuperar, sin recrear ni inventar las demás.

## Pruebas y estado final

| Revisión | Resultado |
|---|---|
| Pruebas backend (suite completa, tras acciones masivas) | 159 aprobadas |
| Pruebas frontend (suite completa, tras el ajuste V.I.P.) | 76 aprobadas |
| Pruebas focalizadas del texto V.I.P. y navegación | 6 aprobadas (incluidas en la suite completa) |
| Build backend | Correcto |
| Build frontend | Correcto |
| Push de los cuatro arreglos anteriores | Publicados en `main` |
| Push del ajuste de textos V.I.P. | Pendiente |
