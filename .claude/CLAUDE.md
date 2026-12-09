# Reglas de Proyecto — AlboMetrics (Claude Code)

## Stack y Comandos
- Frontend (`c:\albometrics-web`): React 19, Vite, Tailwind CSS v4, React Router DOM v7, TanStack Query v5, Vitest, Testing Library.
- Backend (`c:\albometrics-api`): Node.js 22+, Express 5, libSQL/Turso (`@libsql/client`), Zod, JWT (`jsonwebtoken` + `bcryptjs`) con `tokenVersion`, `helmet`, CORS por `FRONTEND_URL` y `express-rate-limit`. Sin Swagger: endpoints documentados en su `README.md`.
- Integracion y Roles (RBAC): una sola via de datos (`useRecurso` + `api` en `src/services/api.js`): sesion real con `fetch` + Bearer en sessionStorage (`GET /api/v1/auth/me`), o Modo Demo Visual con el adaptador `src/demo` (mismo contrato REST). 3 roles (`ADMIN`, `CUERPO_TECNICO`, `ANALISTA_LECTURA`).
- Estructura: `src/views` (contenedores de ruta), `src/features/<modulo>` (componentes y hooks, cada archivo bajo 400 lineas), `src/data` (sesion y semillas del demo). Pruebas de pantallas con `renderVista` / `limpiarEntorno` (`src/test/utilidades.jsx`).
- Test individual: `npx vitest run <ruta-del-test>`
- Suite completa: `npm test -- --run`
- Linter: `npm run lint` | Build: `npm run build`

## Lineamientos
- Proyecto 100% personal, sin restricciones academicas ni limitaciones de formularios/APIs.
- comentarios de codigo: español simple y claro.
- feedback y dialogos: preferir estados react y confirmaciones inline limpias sobre ventanas nativas del navegador.
- estetica visual: modo oscuro premium brutalist (#050505, acentos #101C32, bordes sutiles, alto contraste), abierto a evolucionar.
- git: nunca ejecutar git commit, git push ni crear ramas sin autorizacion explicita.

## Autonomia y Mejoras de Codigo
- libertad de iniciativa: puedes proponer e implementar mejoras tecnicas para optimizar la arquitectura, UX/UI, fluidez o rendimiento.
- filosofia de desarrollo: codigo simple, limpio y mantenible, sin sobreingenieria innecesaria.
- respuestas breves y directas al grano.
