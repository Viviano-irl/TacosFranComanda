# TacosFranComanda
Aplicación web fullstack para la gestión de comandas en una taquería.

## Integrantes
- Cisneros Guerrero Christian Israel | RS23110297
- Franco Gutíerrez Bryan Guadalupe | RS23110308
- Irving Raúl López Apolinar | RS23110290

## Instalación y entorno

Usar Node.js 22.12+ de la rama 22 o Node 24 LTS. Ejecutar desde la raíz en PowerShell.

~~~powershell
npm.cmd --prefix backend ci
npm.cmd --prefix frontend ci
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
~~~

En backend/.env configurar MONGODB_URI, JWT_SECRET, PORT=3000 y FRONTEND_URL=http://localhost:5173.
Usar una clave aleatoria privada para JWT. MongoDB debe admitir transacciones
(Atlas o replica set). Autorizar las IP del equipo y asignar readWrite a la base de desarrollo.
Si cambia la API, definir VITE_API_URL en frontend/.env.local con el sufijo /api/v1.
Las credenciales de Atlas y la firma JWT pertenecen al servidor.

## Inicio

En backend, ejecutar node src/config/db.cjs para probar la conexión.
Después, npm.cmd run seed carga 15 folios de demostración sin duplicarlos, y npm.cmd start inicia Express.
En otra terminal, entrar en frontend y ejecutar npm.cmd run dev -- --port 5173 --strictPort.
Abrir http://localhost:5173 y registrar la cuenta. Cada usuario nuevo o anterior sin rol
queda pendiente de aprobación. Verificar su ID con la persona antes de habilitarla.

Desde backend, el responsable de la base asigna el rol por ID con
node scripts/rol.cjs ID_VERIFICADO admin. Para el resto sustituir admin por mesero, cocina,
cajero o pendiente. El cambio invalida sesiones anteriores. Volver a entrar.
Solo las personas de confianza deben tener acceso directo de escritura en Atlas.

## Permisos

Admin gestiona catálogos, comandas y cobros. Mesero crea y modifica sus pedidos pendientes.
Cocina avanza a preparando y entregado. Cajero cobra pedidos entregados.
Todo el personal aprobado puede consultar catálogos y pedidos. Los registros previos sin autor
los edita el administrador. Una venta pagada queda protegida contra edición y borrado.
El flujo de devoluciones queda fuera de esta entrega.

## API

Base local http://localhost:3000/api/v1. Enviar Authorization con Bearer y el token de login.
El registro e inicio son públicos. Las cuentas pendientes solo acceden a su perfil y sesión.

- GET /health. POST /auth/register, /auth/login y /auth/logout. GET /auth/me.
- /users, /mesas, /platillos y /pedidos admiten GET y POST. Usar /:id para GET, PATCH y DELETE.
  Las cuentas solo pueden consultar, editar y eliminar su propio perfil.
- GET /pedidos/resumen devuelve recientes y grupos. El tablero y el listado se actualizan cada cinco segundos.
- GET /pedidos?q=DEMO&estado=pendiente&page=1&limit=8 admite también mesaId.
- POST /pedidos acepta mesaId y productos con platilloId y cantidad por renglón.
  Se conserva la entrada de un solo platillo con mesaId, platilloId y cantidad.
  PATCH con estado debe enviarse por separado. Los precios y subtotales se calculan en el servidor.

~~~json
{"mesaId":"ID_MESA","productos":[{"platilloId":"ID_1","cantidad":2},{"platilloId":"ID_2","cantidad":1}]}
~~~

## Pruebas

En backend, npm.cmd test ejecuta pruebas locales sin conexión a Atlas.
Para npm.cmd run test:api usar una base de desarrollo aislada y un administrador de pruebas.
El recorrido conserva una venta pagada y sus referencias. En una segunda terminal en backend:

~~~powershell
$cred = Get-Credential -Message 'Correo y clave del administrador de pruebas'
$body = @{email=$cred.UserName; password=$cred.GetNetworkCredential().Password} | ConvertTo-Json
$env:API_URL = 'http://localhost:3000/api/v1'
$env:TEST_ADMIN_TOKEN = (Invoke-RestMethod -Method Post -Uri "$env:API_URL/auth/login" -ContentType 'application/json' -Body $body).token
try { npm.cmd run test:api } finally { Remove-Item Env:TEST_ADMIN_TOKEN; Remove-Variable cred,body }
~~~

En frontend, ejecutar npm.cmd run lint y npm.cmd run build.
