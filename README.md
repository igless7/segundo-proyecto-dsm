<<<<<<< HEAD

# 🎉 Community Events - API Backend

Sistema de gestión de eventos comunitarios desarrollado con Node.js, Express, TypeScript y PostgreSQL.

![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)
![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)


## 📋 Enlaces del Proyecto

| Recurso | Enlace |
|---------|--------|
| 📌 **Trello/Notion** | [Ver Tablero](https://trello.com/tu-tablero) |
| 🎨 **Mockups Figma** | [Ver Diseños](https://figma.com/tu-proyecto) |
| 📱 **App Android** | [Repositorio](https://github.com/tu-repo-android) |

---

## 📜 Licencia

Este proyecto está licenciado bajo **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**.

### Esto significa que puedes:
- ✅ **Compartir** — copiar y redistribuir el material
- ✅ **Adaptar** — remezclar, transformar y construir a partir del material

### Bajo las siguientes condiciones:
- 📛 **Atribución** — Debes dar crédito apropiado
- 🚫 **NoComercial** — No puedes usar el material con fines comerciales
- 🔄 **CompartirIgual** — Si remezclas, debes distribuir bajo la misma licencia

[Ver licencia completa](https://creativecommons.org/licenses/by-nc-sa/4.0/)

---

## 🚀 Tecnologías Utilizadas

### Backend
- **Runtime:** Node.js 20.x
- **Framework:** Express.js 4.x
- **Lenguaje:** TypeScript 5.x
- **Base de Datos:** PostgreSQL 15
- **Autenticación:** JWT + Passport.js (OAuth2)
- **Validación:** express-validator
- **ORM:** Raw SQL con pg (node-postgres)

### DevOps
- Docker & Docker Compose
- GitHub Actions (CI/CD)

---

## 📁 Estructura del Proyecto

```
community-events-api/
├── src/
│   ├── config/          # Configuraciones
│   ├── controllers/     # Controladores
│   ├── middlewares/     # Middlewares
│   ├── models/          # Modelos de datos
│   ├── routes/          # Rutas API
│   ├── services/        # Lógica de negocio
│   ├── types/           # Tipos TypeScript
│   ├── utils/           # Utilidades
│   └── database/        # Migraciones y seeds
├── tests/               # Tests unitarios e integración
├── docker-compose.yml
├── Dockerfile
└── package.json
```

---

## ⚙️ Instalación y Configuración

### Prerrequisitos
- Node.js 20.x o superior
- PostgreSQL 15 o Docker
- npm o yarn

### 1. Clonar el repositorio
```bash
git clone 
cd community-events-api
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

### 4. Iniciar base de datos (Docker)
```bash
docker-compose up -d postgres pgadmin
```

### 5. Ejecutar migraciones
```bash
# Las migraciones se ejecutan automáticamente con Docker
# O manualmente:
psql -U postgres -d community_events -f src/database/migrations/001_initial_schema.sql
```

### 6. Iniciar servidor de desarrollo
```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

---

## 📡 Endpoints de la API

### Autenticación
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Registro de usuario |
| POST | `/api/v1/auth/login` | Inicio de sesión |
| POST | `/api/v1/auth/refresh-token` | Refrescar token |
| GET | `/api/v1/auth/google` | Login con Google |
| GET | `/api/v1/auth/facebook` | Login con Facebook |
| GET | `/api/v1/auth/profile` | Obtener perfil |

### Eventos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/events` | Listar eventos |
| GET | `/api/v1/events/upcoming` | Eventos próximos |
| GET | `/api/v1/events/:id` | Detalle de evento |
| POST | `/api/v1/events` | Crear evento* |
| PUT | `/api/v1/events/:id` | Actualizar evento* |
| DELETE | `/api/v1/events/:id` | Eliminar evento* |
| POST | `/api/v1/events/:id/register` | Registrarse a evento |
| DELETE | `/api/v1/events/:id/register` | Cancelar registro |

*Requiere rol de organizador

### Comentarios
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/events/:id/comments` | Ver comentarios |
| POST | `/api/v1/events/:id/comments` | Agregar comentario |

---

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests con coverage
npm run test:coverage
```

---

## 🐳 Docker

### Desarrollo
```bash
docker-compose up -d postgres pgadmin
npm run dev
```

### Producción
```bash
docker-compose --profile production up -d
```

### Acceso a pgAdmin
- URL: http://localhost:5050
- Email: admin@admin.com
- Password: admin123

---

## 🎨 Mockups UI/UX

Los diseños de la aplicación móvil fueron realizados en Figma:

### Pantallas Principales
![Login](./docs/mockups/login.png)
![Home](./docs/mockups/home.png)
![Event Detail](./docs/mockups/event-detail.png)

[Ver todos los diseños en Figma](https://figma.com/tu-proyecto)

---
 

### Tablero Kanban
Nuestro tablero en Trello contiene las columnas:
- 📥 Backlog
- 📋 To Do (Sprint actual)
- 🔄 In Progress
- 👀 Code Review
- ✅ Done

---


**Desarrollado con ❤️**

