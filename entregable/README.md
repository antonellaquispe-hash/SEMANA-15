# Entregable — Seguridad en la tienda, Semana 15

**Estudiante:** ____________________

**Curso:** Desarrollo de Aplicaciones Empresariales

**Actividad:** DAE — Lab15 — Seguridad en la tienda

**Sección:** 4-C24-A

**Periodo:** 2026-2

## Desarrollo

Se aplicaron controles de seguridad al proyecto acumulativo de tienda. El informe detallado de hallazgos, correcciones y escenarios por ejecutar está en [04-auditoria-seguridad.md](04-auditoria-seguridad.md).

### Implementación realizada

- El ingreso de tienda emite access y refresh JWT; el endpoint de refresh permite renovar los tokens.
- El catálogo se consulta sin iniciar sesión. Las operaciones de escritura de productos y categorías exigen un usuario `is_staff`.
- La API de pedidos requiere JWT, muestra solo pedidos del usuario autenticado y no admite modificación ni eliminación desde la API.
- El servidor toma los precios vigentes de la base de datos y genera el total de cada pedido.
- Axios centraliza el almacenamiento y envío Bearer, renueva el access vencido y cierra la sesión cuando el refresh es rechazado.
- Clave Django, hosts, orígenes CORS, contraseña de admin y duración JWT se configuran mediante `.env`, excluido de Git. El cliente solo recibe la dirección pública de API.

### Evidencia y casos de comprobación

Los pasos reproducibles para login, refresh, permisos, aislamiento entre usuarios, total manipulado y revisión de secretos están enumerados en el informe de auditoría. Las pruebas HTTP, migraciones, build y capturas nuevas aún no se han ejecutado; no se presentan resultados simulados. Las capturas que ya existían describen el estado anterior del catálogo y no sirven como evidencia de Semana 15.

### Conclusiones

La revisión de código encontró autenticación sin expiración y operaciones de catálogo abiertas a escritura anónima. El código de tienda ahora incorpora JWT, separación de permisos y filtrado de pedidos por propietario. Falta ejecutar los escenarios en el entorno local, registrar sus respuestas observadas y añadir capturas actualizadas antes de la entrega académica.

## Base acumulativa

Se conservan las aplicaciones de cuestionarios y catálogo de las semanas anteriores, junto con el cliente React, los modelos de pedidos y la documentación previa. La autenticación DRF Token del API de cuestionarios sigue separada de la autenticación JWT de la tienda.
