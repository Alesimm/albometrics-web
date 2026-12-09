# AlboMetrics Web

[![CI](https://github.com/Alesimm/albometrics-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Alesimm/albometrics-web/actions/workflows/ci.yml)

**AlboMetrics** es una plataforma web de gestión y analítica deportiva para el plantel profesional de **Colo-Colo**: plantel, rendimiento individual, pizarra táctica, calendario, centro médico y mesa de ayuda, con datos reales del club y control de acceso por roles.

Frontend en React. Backend: [`Alesimm/albometrics-api`](https://github.com/Alesimm/albometrics-api).

> Proyecto personal de portafolio, sin afiliación oficial con el club.

| Inicio | Panel principal | Pizarra táctica |
|---|---|---|
| ![Portada con acceso al demo y acceso con cuenta](docs/capturas/01-inicio.png) | ![Panel con campaña, último partido y noticias](docs/capturas/02-panel.png) | ![Pizarra táctica con sustituciones y parámetros](docs/capturas/03-pizarra.png) |

---

## Dos formas de entrar

| | Modo Demo Visual | Acceso con cuenta |
|---|---|---|
| Cómo | Un clic en **Explorar Demo Visual** | Correo y contraseña |
| Necesita backend | No: abre al instante aunque el servidor esté dormido | Sí |
| Datos | De ejemplo, guardados solo en la pestaña (`sessionStorage`) | Reales, en la base de datos |
| Roles | Se cambian en vivo desde la barra superior | El de la cuenta |
| Cuentas | Ninguna: no hay contraseñas demo | Las crea un `ADMIN`; no hay registro público |

El demo muestra el badge **MODO DEMO VISUAL**, permite **reiniciar** los datos de ejemplo y, si el backend está despierto, refresca tabla y noticias desde un snapshot público de solo lectura (sin correos, tickets ni fichas médicas).

---

## Arquitectura

```
pantalla ──> useRecurso (TanStack Query) ──> api (src/services/api.js)
                                               ├─ sesión real ──> fetch + Bearer ──> albometrics-api
                                               └─ modo demo ───> src/demo (mismo contrato REST, sessionStorage)
```

- **Una sola vía de datos.** Las pantallas no saben si están en demo o con sesión real: piden `/api/v1/...` y el cliente decide. El adaptador del demo (`src/demo/rutas/*`) responde las mismas rutas, formas y permisos que el backend.
- **Caché y estados.** `useRecurso` (sobre TanStack Query) entrega `datos`, `cargando`, `error`, `recargar` y `actualizar`; cada pantalla muestra skeletons mientras carga y un aviso con reintento si la API falla.
- **Sesión.** Token `Bearer` en `sessionStorage` (se pierde al cerrar la pestaña, dura 2 horas) y verificación con `GET /api/v1/auth/me` al recargar. El cambio de contraseña y el cierre global invalidan las demás sesiones.
- **Servidor dormido.** El hosting gratuito apaga el backend tras 15 minutos sin uso. El login lo consulta (`/api/health`) y avisa *"Despertando servidor…"*; no se usan pings permanentes.
- **Roles (RBAC).**
  - `ADMIN`: CRUD completo, gestión de cuentas y sincronización de fuentes externas.
  - `CUERPO_TECNICO`: directrices, formaciones y centro médico (sin eliminaciones administrativas ni edición de plantel/calendario).
  - `ANALISTA_LECTURA`: consulta en Plantel, Rendimiento, Formaciones y Calendario; sin Centro Médico; puede crear tickets de soporte.

### Estructura
```
src/
  views/        contenedores de cada ruta
  features/     componentes y hooks por módulo (cada archivo bajo 400 líneas)
  components/   layout, guardia de rutas y piezas compartidas (ui/)
  hooks/        useRecurso, useSesion, useEstadoServidor
  services/     cliente api y cliente de consultas
  demo/         adaptador del modo demo (rutas espejo del backend)
  data/         sesión (authData) y semillas del demo
```

---

## Módulos
1. **Inicio (`/login`):** portada con acceso al demo en un clic, acceso con cuenta y estado del servidor.
2. **Panel Principal (`/dashboard`):** campaña en el torneo, último y próximo partido, tabla de posiciones y noticias reales con enlace a la fuente.
3. **Plantel (`/plantel`):** CRUD con restricciones por rol; los jugadores sincronizados muestran la insignia *Dato oficial*.
4. **Rendimiento (`/rendimiento`):** radar SVG de 6 ejes, partidos recientes y directrices tácticas.
5. **Pizarra Táctica (`/formaciones`):** cancha con sustituciones por toque o arrastre, parámetros y esquemas.
6. **Calendario (`/calendario`):** fixture y resultados de todos los torneos.
7. **Centro Médico (`/medico`):** fichas clínicas, fases y altas (oculto para `ANALISTA_LECTURA`).
8. **Soporte (`/soporte`):** mesa de ayuda; cada persona ve solo sus tickets, el `ADMIN` ve todos.
9. **Cuenta (`/cuenta`):** cambio de contraseña y cierre global; para `ADMIN`, cuentas de acceso y estado de las fuentes externas con *Sincronizar ahora*.

---

## Stack
- React 19, Vite 8, React Router 7, Tailwind CSS v4 (`@tailwindcss/vite`).
- TanStack Query v5 para caché, reintentos y estados de carga.
- Vitest + React Testing Library + `jsdom`, ESLint, GitHub Actions en cada push y pull request.

---

## Desarrollo local

```bash
npm install
cp .env.example .env   # opcional: por defecto apunta a http://localhost:3001
npm run dev            # http://localhost:5173
```

El **modo demo** funciona sin backend. Para el acceso con cuenta levanta [`albometrics-api`](https://github.com/Alesimm/albometrics-api#desarrollo-local) (puerto `3001`) y entra con la cuenta `ADMIN` definida en su `.env`.

```bash
npm test         # suite completa
npm run lint
npm run build
```

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API, sin barra final (por defecto `http://localhost:3001`) |

---

## Despliegue en Vercel (plan gratuito)

1. Despliega primero el backend siguiendo la guía de [`albometrics-api`](https://github.com/Alesimm/albometrics-api#despliegue) (Turso + Render) y copia su URL pública.
2. En Vercel: **Add New → Project**, importa este repositorio (detecta Vite solo).
3. Agrega la variable de entorno `VITE_API_URL` con la URL del backend y despliega.
4. En Render, define `FRONTEND_URL` con el dominio que te entregó Vercel (CORS por lista blanca) y vuelve a desplegar el backend.

`vercel.json` ya incluye la reescritura para rutas de la SPA, caché inmutable de los assets y cabeceras de seguridad con una **CSP estricta**. La CSP permite conexiones a `https://*.onrender.com`; si el backend usa otro dominio, agrégalo en `connect-src`.

---

## Autor
**Alexander Simpertigue** (`Alesimm`) — proyecto personal fullstack (React + Node.js/Express + libSQL).
