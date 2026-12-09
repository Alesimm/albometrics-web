# AlboMetrics v1 — Idea Inicial (Frontend Base)

> **Versión Inicial (v1):** Este repositorio conserva la primera versión funcional de **AlboMetrics**. El desarrollo activo, evolucionado a arquitectura profesional de producción, vive en [`Alesimm/albometrics-web`](https://github.com/Alesimm/albometrics-web).

**AlboMetrics** es una aplicación web en React para la gestión estratégica y analítica deportiva del plantel profesional del **Club Social y Deportivo Colo-Colo**.

---

## Arquitectura Cliente-Servidor

Este frontend se conecta vía `fetch` (`src/services/api.js`) con el servidor independiente **`albometrics-api`** (`http://localhost:3001`), incorporando:
- **Autenticación JWT (`POST /api/v1/auth/login`):** Emisión de token y verificación/renovación automática ante recargas de página (`F5`) mediante `GET /api/v1/auth/me`.
- **Control de Acceso por Roles (RBAC):**
  - `ADMIN` (`admin@colocolo.cl` / `colo2026`): Acceso completo CRUD en las 8 pantallas.
  - `CUERPO_TECNICO` (`tecnico@colocolo.cl` / `tecnico26`): Gestión operativa de directrices tácticas, formaciones y centro médico (sin eliminaciones administrativas ni edición del plantel/calendario).
  - `ANALISTA_LECTURA` (`consulta@colocolo.cl` / `consulta26`): Modo consulta en Plantel, Rendimiento, Formaciones y Calendario; acceso bloqueado a Centro Médico; creación de tickets en Soporte.

---

## Módulos de la Plataforma
1. **Login (`/login`):** Inicio de sesión validado contra el backend con opción de recordar sesión (`localStorage` vs `sessionStorage`).
2. **Panel Principal (`/dashboard`):** Resumen del último encuentro, métricas colectivas y noticias.
3. **Catálogo del Plantel (`/plantel`):** CRUD conectado a `/api/v1/jugadores` y restricciones por rol.
4. **Rendimiento Individual (`/rendimiento`):** Radar SVG de 6 ejes, partidos recientes y directrices conectadas a `/api/v2/jugadores` y `/api/v1/directrices`.
5. **Pizarra Táctica (`/formaciones`):** Cancha táctica con sustitución, parámetros y esquemas en `/api/v1/formaciones`.
6. **Calendario (`/calendario`):** Fixture de próximos encuentros e historial en `/api/v1/partidos`.
7. **Centro Médico (`/medico`):** Fichas clínicas, fases y altas médicas en `/api/v1/medico` (oculto para `ANALISTA_LECTURA`).
8. **Soporte Técnico (`/soporte`):** Mesa de ayuda conectada a `/api/v1/soporte`.

---

## Stack Tecnológico
- **Frontend:** React 19, Vite 8, React Router DOM v7, Tailwind CSS v4.
- **Cliente HTTP:** `fetch` nativo centralizado en `src/services/api.js` con envío automático de `Authorization: Bearer <token>`.
- **Testing y Calidad:** Vitest + React Testing Library + `jsdom` (`57` pruebas unitarias) y ESLint.

---

## Cómo ejecutar el proyecto

### 1. Levantar Backend y Frontend juntos
Necesitas **2 terminales** abiertas:
1. **Terminal 1 (Backend — puerto `3001`):**
   ```bash
   cd albometrics-api
   npm install
   npm run dev
   ```
2. **Terminal 2 (Frontend — puerto `5173`):**
   ```bash
   cd albometrics-web
   npm install
   npm run dev
   ```
Luego abre `http://localhost:5173` en tu navegador.

### 2. Verificación (Tests, Linter y Build)
```bash
npm test
npm run lint
npm run build
```

---

## Autor
- **Alexander Simpertigue** (`Alesimm`) — Proyecto personal Fullstack (React + Node.js/Express + SQLite)
