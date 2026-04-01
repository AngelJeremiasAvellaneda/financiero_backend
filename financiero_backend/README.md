# Backend — Portal Mi Banco

API REST construida con **Node.js + Express** que se conecta a **Supabase** como base de datos y proveedor de autenticación. Expone endpoints para autenticación, cuentas, transacciones, préstamos y pagos de servicios.

---

## Requisitos

- Node.js 18+
- Una cuenta y proyecto en [Supabase](https://supabase.com)

---

## Instalación y arranque

```bash
# Instalar dependencias
npm install

# Desarrollo (recarga automática)
npm run dev

# Producción
npm start
```

El servidor corre por defecto en `http://localhost:3000`.

---

## Variables de entorno

Crea un archivo `.env` en la raíz del backend basándote en `.env.example`:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_KEY=tu_service_role_key
JWT_SECRET=mi_secreto_super_seguro_123
PORT=3000
FRONTEND_URL=http://localhost:5500
```

| Variable              | Descripción                                                  |
|-----------------------|--------------------------------------------------------------|
| `SUPABASE_URL`        | URL del proyecto Supabase                                    |
| `SUPABASE_SERVICE_KEY`| Service Role Key (solo para uso server-side, nunca exponer) |
| `JWT_SECRET`          | Secreto para firmar tokens JWT                               |
| `PORT`                | Puerto del servidor (default: 3000)                          |
| `FRONTEND_URL`        | Origen permitido por CORS                                    |

> **Importante:** La `SUPABASE_SERVICE_KEY` tiene permisos elevados. Nunca la incluyas en el frontend ni la expongas públicamente.

---

## Estructura de carpetas

```
financiero_backend/
├── server.js                  # Punto de entrada, configura Express y monta rutas
├── package.json
├── .env / .env.example
├── supabase_setup.sql         # Script SQL para crear las tablas en Supabase
│
├── lib/
│   └── supabase.js            # Cliente de Supabase (singleton)
│
├── middleware/
│   └── auth.js                # Middleware de autenticación JWT
│
└── src/
    ├── routes/                # Define las URLs y aplica middlewares
    │   ├── authRoutes.js
    │   ├── cuentasRoutes.js
    │   ├── transaccionesRoutes.js
    │   ├── prestamosRoutes.js
    │   └── pagosRoutes.js
    │
    ├── controllers/           # Recibe req/res, valida entrada, llama al service
    │   ├── authController.js
    │   ├── cuentasController.js
    │   ├── transaccionesController.js
    │   ├── prestamosController.js
    │   └── pagosController.js
    │
    └── services/              # Lógica de negocio y consultas a Supabase
        ├── authService.js
        ├── cuentasService.js
        ├── transaccionesService.js
        ├── prestamosService.js
        └── pagosService.js
```

El flujo de una petición sigue siempre el mismo camino:

```
Cliente HTTP → Route → Middleware (auth) → Controller → Service → Supabase
```

---

## Conexión con Supabase

### `lib/supabase.js`

Crea y exporta un cliente único de Supabase usando la **Service Role Key**, lo que permite operar sin restricciones de Row Level Security desde el servidor.

```js
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);
```

Este cliente se importa en todos los services para realizar consultas a la base de datos.

---

## Middleware de autenticación

### `middleware/auth.js`

Protege las rutas privadas verificando el JWT emitido por Supabase. Si el token es válido, adjunta el usuario en `req.user` para que los controllers puedan usarlo.

```js
export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (!token) return res.status(401).json({ error: 'No autorizado' });

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: 'Token inválido' });

  req.user = user;
  next();
}
```

Las rutas que usan este middleware requieren el header:

```
Authorization: Bearer <access_token>
```

---

## Punto de entrada

### `server.js`

Configura Express, habilita CORS para el origen definido en `FRONTEND_URL`, parsea JSON y monta todas las rutas bajo el prefijo `/api`.

```js
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

app.use('/api/auth',          authRoutes);
app.use('/api/cuentas',       cuentasRoutes);
app.use('/api/transacciones', transaccionesRoutes);
app.use('/api/prestamos',     prestamosRoutes);
app.use('/api/pagos',         pagosRoutes);
```

---

## Endpoints

### Autenticación — `/api/auth`

No requieren token salvo `GET /me`.

| Método | Ruta              | Body / Params                        | Descripción                        |
|--------|-------------------|--------------------------------------|------------------------------------|
| POST   | `/login`          | `{ email, password }`                | Inicia sesión, retorna token       |
| POST   | `/logout`         | —                                    | Cierra la sesión activa            |
| POST   | `/register`       | `{ email, password, fullName }`      | Registra un nuevo usuario          |
| POST   | `/reset-password` | `{ email, redirectTo }`              | Envía correo de recuperación       |
| GET    | `/me`             | Header: `Authorization: Bearer ...`  | Retorna datos del usuario actual   |

Ejemplo de respuesta exitosa en `/login`:

```json
{
  "success": true,
  "data": {
    "usuario": { "id": "uuid", "email": "[email]", "nombre": "Cliente" },
    "token": "eyJhbGci..."
  }
}
```

---

### Cuentas — `/api/cuentas` 🔒

Todas las rutas requieren autenticación.

| Método | Ruta             | Descripción                                  |
|--------|------------------|----------------------------------------------|
| GET    | `/`              | Lista todas las cuentas del usuario          |
| GET    | `/ahorro`        | Retorna la cuenta de ahorro (tabla dedicada) |
| GET    | `/ahorro/cuenta` | Retorna la cuenta de tipo `ahorro`           |

El service filtra siempre por `user_id` para garantizar aislamiento de datos:

```js
const { data, error } = await supabase
  .from('cuentas').select('*').eq('user_id', userId).order('tipo');
```

---

### Transacciones — `/api/transacciones` 🔒

| Método | Ruta                    | Query params              | Descripción                              |
|--------|-------------------------|---------------------------|------------------------------------------|
| GET    | `/recientes`            | `?limit=5`                | Últimas N transacciones del usuario      |
| GET    | `/`                     | `?tipo=&desde=&hasta=`    | Transacciones con filtros opcionales     |
| GET    | `/cuenta/:cuentaId`     | `?limit=10`               | Transacciones de una cuenta específica   |

El filtrado por fecha usa operadores de Supabase:

```js
if (desde) query = query.gte('fecha', desde);
if (hasta) query = query.lte('fecha', hasta + 'T23:59:59');
```

---

### Préstamos — `/api/prestamos` 🔒

| Método | Ruta | Body                                                        | Descripción                    |
|--------|------|-------------------------------------------------------------|--------------------------------|
| GET    | `/`  | `?limit=5`                                                  | Lista solicitudes del usuario  |
| POST   | `/`  | `{ monto, plazoMeses, tasaAnual, cuotaMensual, proposito }` | Crea una solicitud de préstamo |

Las solicitudes se insertan con estado `pendiente` por defecto:

```js
await supabase.from('solicitudes_prestamo').insert({
  user_id: userId, monto, plazo_meses: plazoMeses,
  tasa_anual: tasaAnual, cuota_mensual: cuotaMensual,
  proposito, estado: 'pendiente'
});
```

---

### Pagos — `/api/pagos` 🔒

| Método | Ruta | Body                              | Descripción                  |
|--------|------|-----------------------------------|------------------------------|
| GET    | `/`  | `?limit=10`                       | Lista pagos del usuario      |
| POST   | `/`  | `{ servicio, contrato, monto }`   | Registra un pago de servicio |

Los pagos se registran con estado `completado` de forma inmediata.

---

## Tablas en Supabase

El archivo `supabase_setup.sql` contiene el script completo para crear las tablas. Las principales son:

| Tabla                  | Descripción                                      |
|------------------------|--------------------------------------------------|
| `cuentas`              | Cuentas bancarias del usuario (corriente, ahorro)|
| `cuentas_ahorro`       | Detalle extendido de cuentas de ahorro           |
| `transacciones`        | Movimientos asociados a una cuenta               |
| `solicitudes_prestamo` | Solicitudes de crédito del usuario               |
| `pagos`                | Pagos de servicios realizados                    |

Todas las tablas incluyen una columna `user_id` que referencia al usuario autenticado de Supabase Auth, garantizando el aislamiento de datos por usuario.

---

## Patrón de respuesta

Todos los endpoints siguen el mismo formato de respuesta:

```json
// Éxito
{ "success": true, "data": { ... } }

// Error
{ "success": false, "message": "Descripción del error" }
```

Los códigos HTTP usados son: `200`, `201` (creación), `400` (validación), `401` (no autorizado), `500` (error interno).
