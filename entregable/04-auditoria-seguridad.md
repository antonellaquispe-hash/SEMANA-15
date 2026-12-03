# Auditoría de seguridad — Semana 15

## Alcance y estado

Se revisó estáticamente la tienda Django/React heredada de la semana 14 y se aplicaron los cambios enumerados abajo. No se ejecutó el servidor, no se hicieron peticiones HTTP de prueba ni se ejecutó la suite. Por eso los códigos de estado y el comportamiento en navegador están definidos como escenarios pendientes, no como resultados obtenidos. La API heredada de cuestionarios mantiene su autenticación DRF Token.

## Cambios aplicados

| Área | Hallazgo en el código de partida | Corrección aplicada | Estado de comprobación |
|---|---|---|---|
| JWT de acceso y refresco | El ingreso emitía un token DRF sin expiración. | SimpleJWT; `/api/auth/login/` devuelve `access`, `refresh` y usuario; `/api/auth/refresh/` renueva tokens. Access configurable (10 min por defecto) y refresh (1 día). | Implementado en código; llamadas HTTP pendientes. |
| Pedidos autenticados | Pedidos ya requerían identidad y se filtraban por `request.user`. | Se limita explícitamente la autenticación de pedidos a JWT; se conserva el filtro propietario y solo GET/POST. | Implementado en código; 401/404 pendientes de petición real. |
| Catálogo público | Productos y categorías permitían escritura anónima. | Lecturas públicas; métodos de escritura solo para `is_staff`. La pantalla oculta controles administrativos a otros usuarios. | Implementado en código; comprobación de permisos pendiente. |
| Cliente Axios | La tienda enviaba el token DRF de forma manual desde `localStorage`; no renovaba expiraciones. | Un módulo central guarda access/refresh, agrega `Bearer`, reintenta tras refresh y emite evento de cierre de sesión ante refresh `401`. | Implementado en código; flujo en navegador pendiente. |
| Precio del pedido | La API ya ignoraba totales de entrada y guardaba el precio del producto. | Se conserva el cálculo en servidor y se deja documentado el intento con total manipulado. No se añadió un campo de total aceptado desde el cliente. | Revisión estática; petición manipulada pendiente. |
| Aislamiento de pedidos | Queryset existente filtraba por usuario. | Se conserva para listas y detalles; el ID de otro dueño queda fuera del queryset. | Revisión estática; escenario cruzado pendiente. |
| Configuración y secretos | Había una clave de desarrollo codificada, orígenes CORS en código y una contraseña de admin por defecto que el comando imprimía. | `.env` raíz ignorado por Git; clave obligatoria y hosts/CORS/JWT configurables. El seed exige contraseña de admin externa y no la imprime. `.env.example` incluye marcadores, no secretos reales. | Revisado estáticamente; inspección de entorno pendiente. |

## Procedimiento para completar en el entorno local

1. Copiar `.env.example` a `.env`, reemplazar los marcadores por valores locales y configurar `frontend/.env` solo con `VITE_API_BASE_URL`.
2. Instalar dependencias, migrar, cargar catálogo y crear dos usuarios cliente distintos, además de un usuario `is_staff`.
3. `POST /api/auth/login/` con credenciales válidas: registrar código `200`, presencia de `access` y `refresh`, y no copiar los valores de token al entregable. Con clave incorrecta, registrar la respuesta de rechazo.
4. `POST /api/auth/refresh/` con refresh válido; repetir con refresh inválido/expirado y registrar el código. El cliente debe volver al ingreso cuando reciba `401`.
5. Llamar `GET /api/orders/` sin token y con token Bearer. Resultado esperado: `401` sin token y `200` con JWT válido.
6. Probar `GET /api/products/` sin sesión: `200`. Probar POST/PATCH/DELETE sin sesión: rechazado; con usuario cliente autenticado: `403`; con `is_staff`: permitido cuando el payload sea válido.
7. Crear un pedido con el usuario A. Consultar su lista como A; luego solicitar el detalle del ID como usuario B. El pedido ajeno debe responder `404`.
8. Enviar un campo `total` manipulado junto a las líneas del pedido. Revisar en la respuesta y base de datos que se calcula desde `Product.price`; el total suministrado por el cliente no debe aceptarse.
9. Revisar en React: ingreso guarda tokens desde el módulo API, el interceptor envía Bearer, una respuesta `401` renueva access y reintenta, y un refresh inválido borra sesión y abre el ingreso. No inspeccionar ni registrar valores de token en capturas.
10. Pasar la lista de auditoría del aula, anotar cada hallazgo, su corrección y cualquier pendiente en esta tabla o en una sección fechada.
11. Ejecutar las comprobaciones automáticas que correspondan y actualizar este informe con comandos y resultados observados antes de entregarlo.
12. Confirmar que `.env`, base de datos y secretos no estén versionados; subir ambos proyectos y el informe al repositorio del equipo.

## Estado de ejecución

- Revisión estática: realizada para las áreas de la tabla.
- Pruebas automáticas, migraciones y compilación React: pendientes.
- Escenarios HTTP y navegador: pendientes.
- Capturas nuevas: pendientes; las capturas existentes corresponden al estado anterior del catálogo y no prueban los controles de Semana 15.
- Hallazgos pendientes de la lista de aula: por registrar después de ejecutar la auditoría completa.
