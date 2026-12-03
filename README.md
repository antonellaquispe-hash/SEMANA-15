# Tienda DAE — Laboratorio Semana 15

Este repositorio parte de SEMANA-13, conserva el API heredado de cuestionarios y extiende la tienda de las semanas 13 y 14 con autenticación JWT, permisos por recurso, renovación de sesión y auditoría de seguridad.

## Puesta en marcha

Se requiere Python 3.12 o superior y Node.js 20 o superior. Copia `.env.example` a `.env` y reemplaza los valores `replace-with-*` por secretos locales. El archivo `.env` está excluido de Git.

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py manage.py migrate
py manage.py seed_catalog
py manage.py runserver 127.0.0.1:8000
```

En otra terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

`VITE_API_BASE_URL` solo contiene la dirección pública de la API. No coloques secretos en variables `VITE_*`: Vite las incluye en el JavaScript que descarga el navegador. Django lee del `.env` raíz `DJANGO_SECRET_KEY`, hosts, orígenes CORS, contraseña del usuario admin y vigencia JWT. La carga de catálogo crea el usuario `admin` con `DJANGO_ADMIN_PASSWORD`; nunca imprime ni guarda esa contraseña. Para probar pedidos, crea también usuarios cliente desde Django Admin o con `createsuperuser`.

## Autenticación y permisos de la tienda

- `POST /api/auth/login/` devuelve `access`, `refresh` y los datos del usuario.
- `POST /api/auth/refresh/` recibe el refresh token y emite tokens renovados.
- Las lecturas de `/api/products/` y `/api/categories/` son públicas.
- Crear, editar o eliminar productos y categorías requiere JWT de un usuario `is_staff`.
- Todas las operaciones de `/api/orders/` requieren JWT. Listas y detalles se limitan a pedidos del usuario autenticado; un pedido ajeno responde `404`.
- El precio unitario y el total se calculan con los precios guardados en la base de datos.
- React guarda los tokens en un único módulo Axios, agrega `Authorization: Bearer`, renueva una sesión vencida y vuelve al ingreso cuando el refresh token recibe `401`.

El desarrollo y los escenarios de auditoría están en [`entregable/04-auditoria-seguridad.md`](entregable/04-auditoria-seguridad.md). Las comprobaciones automáticas y manuales están pendientes de ejecución en un entorno con Django y usuarios de prueba; el informe distingue claramente código revisado de resultados observados.

## API heredada de cuestionarios

Se conservan `quiz`, `quizctl.py` y el esquema anterior `Authorization: Token`. La autenticación JWT se limita a las rutas de la tienda.
