# EcoMarket - Plataforma de Comercio Sostenible

## Descripción
EcoMarket es una plataforma web para la venta de productos ecológicos, desarrollada siguiendo metodologías de ingeniería de software (UIA). Incluye módulos de gestión de usuarios y carrito de compras con persistencia en base de datos.

## Tecnologías
- **Backend**: Node.js + Express
- **Base de datos**: SQLite
- **Frontend**: HTML, CSS (Bootstrap), JavaScript
- **Autenticación**: JWT + bcrypt

## Instalación y ejecución

### 1. Instalar dependencias
```bash
npm install
```

### 2. Iniciar el servidor
```bash
npm start
# o para desarrollo con recarga automática
npm run dev
```

### 3. Acceder a la aplicación
- Abrir http://localhost:3000 en el navegador
- La aplicación servirá tanto el frontend como el backend

## Estructura del proyecto
```
├── server.js          # Punto de entrada del backend
├── db.js              # Conexión e inicialización de base de datos
├── routes/
│   ├── users.js       # Endpoints de gestión de usuarios
│   └── cart.js        # Endpoints del carrito de compras
├── JS/
│   ├── user.js        # Lógica frontend de autenticación
│   └── cart.js        # Lógica frontend del carrito
├── docs/
│   └── technical-guidelines.md  # Guía técnica del proyecto
├── index.html         # Página principal
├── Inicio.html        # Página de login/registro
├── productos.html     # Catálogo de productos
├── contacto.html      # Página de contacto
├── CSS/               # Estilos CSS
├── IMG/               # Imágenes de productos
└── package.json       # Dependencias del proyecto
```

## Funcionalidades implementadas

### Gestión de usuarios
- Registro de nuevos usuarios
- Inicio de sesión con validación
- Almacenamiento seguro de contraseñas (bcrypt)
- Autenticación JWT
- Persistencia en base de datos SQLite

### Carrito de compras
- Agregar productos al carrito
- Actualizar cantidades
- Eliminar productos
- Visualización del carrito
- Persistencia por usuario

## API Endpoints

### Usuarios
- `POST /api/users/register` - Registrar usuario
- `POST /api/users/login` - Iniciar sesión
- `GET /api/users/:id` - Obtener perfil (autenticado)

### Carrito
- `POST /api/cart/add` - Agregar producto
- `GET /api/cart/:userId` - Obtener carrito
- `PUT /api/cart/:userId/item/:productId` - Actualizar cantidad
- `DELETE /api/cart/:userId/item/:productId` - Eliminar producto

## Base de datos
El proyecto utiliza SQLite con las siguientes tablas:
- `users`: id, nombre, correo, password
- `cart_items`: id, userId, productId, cantidad, nombreProducto, precioUnitario

## Desarrollo futuro
- Implementar checkout y pagos
- Agregar más productos y categorías
- Mejorar UI/UX del carrito
- Implementar roles de usuario (admin, cliente)
- Agregar tests unitarios e integración

## Contribución
Este proyecto sigue las mejores prácticas de UIA:
- Separación clara de capas (presentación, lógica, datos)
- Contratos API consistentes
- Validación y sanitización de datos
- Manejo de errores robusto
- Documentación técnica completa

Para contribuir, revisar la guía técnica en `docs/technical-guidelines.md`.