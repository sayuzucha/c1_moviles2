# Gastos API — Backend Node.js

API RESTful para la app Flutter de gastos personales.

**Stack:** Node.js + Express + SQLite (better-sqlite3) + JWT + bcrypt

No necesita MySQL, PostgreSQL ni Docker.
La base de datos es un archivo `.db` que se crea automáticamente.

---

## Instalación y arranque

```bash
# 1. Instalar dependencias
npm install

# 2. Arrancar en modo desarrollo (con auto-reload)
npm run dev

# 3. O arrancar en modo producción
npm start
```

El servidor corre en **http://localhost:8000**

---

## Estructura del proyecto

```
gastos_api/
├── package.json
├── gastos.db              ← Se crea automáticamente al arrancar
└── src/
    ├── index.js           ← Servidor Express + middlewares globales
    ├── config/
    │   ├── database.js    ← Conexión SQLite + creación de tablas
    │   └── env.js         ← Variables de entorno con defaults
    ├── middlewares/
    │   └── auth.middleware.js   ← Verificación JWT
    ├── models/
    │   ├── user.model.js        ← Consultas SQL de usuarios
    │   └── expense.model.js     ← Consultas SQL de gastos
    ├── controllers/
    │   ├── auth.controller.js   ← Lógica de registro e inicio de sesión
    │   └── expense.controller.js ← Lógica CRUD de gastos
    └── routes/
        ├── auth.routes.js       ← POST /register, POST /login
        └── expense.routes.js    ← GET/POST/PUT/DELETE /expenses
```

---

## Endpoints

### Auth (sin token)

| Método | Endpoint | Body |
|--------|----------|------|
| POST | `/api/auth/register` | `{ name, email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |

**Respuesta exitosa:**
```json
{
  "id": 1,
  "name": "Ana García",
  "email": "ana@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Expenses (requieren `Authorization: Bearer <token>`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/expenses` | Lista todos los gastos del usuario |
| POST | `/api/expenses` | Crea un nuevo gasto |
| GET | `/api/expenses/:id` | Obtiene un gasto por ID |
| PUT | `/api/expenses/:id` | Actualiza un gasto |
| DELETE | `/api/expenses/:id` | Elimina un gasto (responde 204) |

**Body para POST/PUT:**
```json
{
  "description": "Súper semanal",
  "amount": 450.50,
  "category": "Comida",
  "date": "2026-05-26",
  "notes": "Opcional"
}
```

**Categorías válidas:**
`Comida`, `Transporte`, `Salud`, `Ocio`, `Educación`, `Hogar`, `Ropa`, `Otros`

---

## Conexión desde Flutter

En `lib/core/constants/api_constants.dart`:

```dart
// Emulador Android (apunta al localhost de tu PC)
static const String baseUrl = 'http://10.0.2.2:8000/api';

// Dispositivo físico en la misma red WiFi
// static const String baseUrl = 'http://192.168.1.XXX:8000/api';
// (reemplaza XXX con la IP local de tu PC: ejecuta ipconfig en Windows o ifconfig en Mac)
```

---

## Probar con curl

```bash
# Registrar usuario
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana García","email":"ana@test.com","password":"12345678"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@test.com","password":"12345678"}'

# Crear gasto (reemplaza TOKEN con el token recibido)
curl -X POST http://localhost:8000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"description":"Uber","amount":95,"category":"Transporte","date":"2026-05-26"}'

# Listar gastos
curl http://localhost:8000/api/expenses \
  -H "Authorization: Bearer TOKEN"

# Actualizar gasto (id=1)
curl -X PUT http://localhost:8000/api/expenses/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"description":"Uber editado","amount":100,"category":"Transporte","date":"2026-05-26"}'

# Eliminar gasto (id=1)
curl -X DELETE http://localhost:8000/api/expenses/1 \
  -H "Authorization: Bearer TOKEN"
```

---

## Notas de seguridad

- Las contraseñas se hashean con **bcrypt** (10 rondas)
- Los tokens JWT expiran en **7 días**
- Cada usuario solo puede acceder a sus propios gastos
- Para producción, cambia `JWT_SECRET` en `src/config/env.js` por una cadena larga y aleatoria
