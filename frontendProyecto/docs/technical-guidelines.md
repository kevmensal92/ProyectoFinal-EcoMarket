# EcoMarket - Guía técnica

## Objetivo
Desarrollar los módulos de gestión de usuarios/clientes y carrito de compra, respetando coherencia de datos e implementando una conexión básica a base de datos.

## Contexto del frontend actual
- `Inicio.html` es la pantalla de login/registro.
- `index.html` es la landing page principal.
- La aplicación usa Bootstrap y CSS local.
- No existe todavía un backend o persistencia de datos.

## Metodología UIA aplicada
1. **Unidad funcional**: separar módulo de gestión de usuarios de módulo de carrito.
2. **Interfaz**: definir contratos claros entre frontend y backend.
3. **Arquitectura**: usar capas de presentación, lógica de negocio y datos.

---

## 1. Módulo de gestión de usuarios/clientes

### 1.1 Modelo de datos
Entidad: `User`
- `id` (integer, autoincrement)
- `nombre` (string)
- `correo` (string, único)

### 1.2 Reglas de coherencia
- `correo` debe ser único y válido.
- `id` se asigna en la base de datos.
- `nombre` es obligatorio.
- Los datos del usuario deben mantenerse consistentes entre el login y el carrito.

### 1.3 Funcionalidades mínimas
- Registro de cliente: nombre, correo, contraseña.
- Login de cliente: correo + contraseña.
- Consulta de perfil: obtener `id`, `nombre`, `correo`.
- Listado de clientes (admin / depuración).

### 1.4 API recomendada
`POST /api/users/register`
- Request body: `{ nombre, correo, password }`
- Response: `{ id, nombre, correo }`

`POST /api/users/login`
- Request body: `{ correo, password }`
- Response: `{ id, nombre, correo, token }`

`GET /api/users/:id`
- Response: `{ id, nombre, correo }`

`GET /api/users`
- Response: `[{ id, nombre, correo }]`

### 1.5 Integración frontend
- Convertir el formulario de `Inicio.html` en login real.
- Agregar lógica a `JS/user.js` para llamar a `/api/users/register` y `/api/users/login`.
- Guardar el `id` y `correo` del usuario en `localStorage` o en sesión.
- Usar el mismo `id` al agregar productos al carrito.

---

## 2. Módulo de carrito de compra

### 2.1 Modelo de datos
Entidad: `CartItem`
- `id` (integer, autoincrement)
- `userId` (integer, referencia a `User.id`)
- `productId` (integer)
- `cantidad` (integer)
- `nombreProducto` (string) - opcional para comodidad
- `precioUnitario` (decimal) - opcional

Entidad opcional: `Cart`
- `userId` (integer)
- `estado` (string, por ejemplo `active`, `checked_out`)

### 2.2 Reglas de coherencia
- Cada `CartItem` debe tener un `userId` válido.
- Si el usuario agrega el mismo producto dos veces, incrementar `cantidad` en lugar de duplicar.
- El carrito existe mientras el usuario está activo.

### 2.3 Funcionalidades mínimas
- Agregar producto al carrito.
- Eliminar producto del carrito.
- Actualizar cantidad.
- Mostrar resumen del carrito por usuario.

### 2.4 API recomendada
`POST /api/cart/add`
- Body: `{ userId, productId, cantidad }`
- Response: carrito actualizado.

`GET /api/cart/:userId`
- Response: `[{ productId, cantidad, nombreProducto, precioUnitario }]`

`PUT /api/cart/:userId/item/:productId`
- Body: `{ cantidad }`

`DELETE /api/cart/:userId/item/:productId`

### 2.5 Integración frontend
- En `productos.html`, agregar botón `Agregar al carrito` para cada producto.
- El botón debe llamar al endpoint `POST /api/cart/add` con `userId` del usuario activo.
- Mostrar un resumen de carrito, por ejemplo en una barra lateral o página propia.
- Mantener el estado del carrito en el backend, no sólo en memoria del navegador.

---

## 3. Conexión básica a base de datos

### 3.1 Recomendación de stack mínimo
- Backend: Node.js + Express.
- Base de datos: SQLite para desarrollo local.
- Opcional: MySQL / MariaDB si se requiere entorno más robusto.

### 3.2 Esquema de base de datos
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

CREATE TABLE cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId INTEGER NOT NULL,
  productId INTEGER NOT NULL,
  cantidad INTEGER NOT NULL DEFAULT 1,
  nombreProducto TEXT,
  precioUnitario REAL,
  FOREIGN KEY(userId) REFERENCES users(id)
);
```

### 3.3 Conexión básica en Node.js
- Usar `sqlite3` o `better-sqlite3`.
- Abrir conexión en un archivo de datos central.
- Exponer funciones para crear usuarios y manejar el carrito.

Ejemplo de archivo `db.js`:
```js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./eco-market.db');

function initialize() {
  db.run(`CREATE TABLE IF NOT EXISTS users (...);`);
  db.run(`CREATE TABLE IF NOT EXISTS cart_items (...);`);
}

module.exports = { db, initialize };
```

### 3.4 Consideraciones de seguridad
- Nunca guardar contraseñas en texto plano.
- En un primer prototipo, acepta un hash sencillo con `bcrypt`.
- Validar y sanitizar datos antes de insertar en DB.

---

## 4. Propuesta de ruta de implementación
1. Crear el backend con Express y SQLite.
2. Definir el esquema de tablas `users` y `cart_items`.
3. Implementar APIs de usuario: registro, login, consulta.
4. Implementar APIs de carrito: agregar, listar, actualizar, eliminar.
5. Conectar `Inicio.html` con `/api/users/login` y `/api/users/register`.
6. Conectar `productos.html` con los endpoints de carrito.
7. Probar flujo completo: register → login → agregar producto → ver carrito.

---

## 5. Buenas prácticas UIA para EcoMarket
- Mantener separación clara entre capa de presentación y capa de datos.
- Definir contratos JSON simples y estables.
- Usar nombres consistentes: `userId` en todos los módulos.
- Documentar cada endpoint y cada entidad con ejemplos.
- Evitar lógica de negocio en el HTML; colocar scripts en `JS/`.

---

## 6. Archivos sugeridos a crear
- `server.js` o `app.js`
- `db.js`
- `routes/users.js`
- `routes/cart.js`
- `JS/user.js`
- `JS/cart.js`
- `docs/technical-guidelines.md`

## 7. Nota final
Este enfoque permite que la plataforma EcoMarket evolucione desde un frontend estático hacia un sistema con persistencia y funcionalidad real. La clave es mantener datos coherentes (`id`, `nombre`, `correo`) y que el carrito siempre esté asociado al usuario autenticado.
