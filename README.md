# AlboMetrics Web

[![CI](https://github.com/Alesimm/albometrics-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Alesimm/albometrics-web/actions/workflows/ci.yml)

**AlboMetrics** es una aplicación web en React para la gestión estratégica y analítica deportiva del plantel profesional del **Club Social y Deportivo Colo-Colo**.
Backend: [`Alesimm/albometrics-api`](https://github.com/Alesimm/albometrics-api).

---

## Arquitectura Cliente-Servidor

Este frontend se conecta vía `fetch` (`src/services/api.js`) con la API **`albometrics-api`**, incorporando:
- **Autenticación JWT (`POST /api/v1/auth/login`):** emisión de token y verificación/renovación automática al recargar la página mediante `GET /api/v1/auth/me`.
- **Control de Acceso por Roles (RBAC):**
  - `ADMIN`: acceso completo CRUD en todas las pantallas.
  - `CUERPO_TECNICO`: gestión operativa de directrices tácticas, formaciones y centro médico (sin eliminaciones administrativas ni edición del plantel/calendario).
  - `ANALISTA_LECTURA`: modo consulta en Plantel, Rendimiento, Formaciones y Calendario; sin acceso a Centro Médico; creación de tickets en Soporte.
- Las cuentas reales las crea un `ADMIN` desde la API; no hay credenciales de prueba publicadas.

---

## Módulos de la Plataforma
1. **Login (`/login`):** inicio de sesión validado contra el backend.
2. **Panel Principal (`/dashboard`):** resumen del último encuentro, métricas colectivas y noticias.
3. **Catálogo del Plantel (`/plantel`):** CRUD conectado a `/api/v1/jugadores` con restricciones por rol.
4. **Rendimiento Individual (`/rendimiento`):** radar SVG de 6 ejes, partidos recientes y directrices (`/api/v2/jugadores` y `/api/v1/directrices`).
5. **Pizarra Táctica (`/formaciones`):** cancha táctica con sustituciones, parámetros y esquemas en `/api/v1/formaciones`.
6. **Calendario (`/calendario`):** fixture de próximos encuentros e historial en `/api/v1/partidos`.
7. **Centro Médico (`/medico`):** fichas clínicas, fases y altas médicas en `/api/v1/medico` (oculto para `ANALISTA_LECTURA`).
8. **Soporte Técnico (`/soporte`):** mesa de ayuda conectada a `/api/v1/soporte`.

---

## Stack Tecnológico
- **Frontend:** React 19, Vite 8, React Router DOM v7, Tailwind CSS v4 (plugin nativo `@tailwindcss/vite`).
- **Cliente HTTP:** `fetch` nativo centralizado en `src/services/api.js` con envío automático de `Authorization: Bearer <token>`.
- **Testing y Calidad:** Vitest + React Testing Library + `jsdom` y ESLint, verificados en GitHub Actions en cada push y pull request.

---

## Cómo ejecutar el proyecto

### 1. Levantar Backend y Frontend juntos
1. **Backend (puerto `3001`):** sigue las instrucciones de [`albometrics-api`](https://github.com/Alesimm/albometrics-api#desarrollo-local) (define `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` en su `.env`).
2. **Frontend (puerto `5173`):**
   ```bash
   cd albometrics-web
   npm install
   cp .env.example .env   # opcional: VITE_API_URL apunta a http://localhost:3001 por defecto
   npm run dev
   ```
Luego abre `http://localhost:5173` e inicia sesión con la cuenta `ADMIN` que configuraste en el backend.

### 2. Verificación (Tests, Linter y Build)
```bash
npm test
npm run lint
npm run build
```

### Variables de entorno
| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API (por defecto `http://localhost:3001`) |

---

## Autor
- **Alexander Simpertigue** (`Alesimm`) — Proyecto personal Fullstack (React + Node.js/Express + libSQL)
