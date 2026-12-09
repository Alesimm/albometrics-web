# Reglas de Proyecto — AlboMetrics (Claude Code)

## Stack y Comandos
- Frontend (`c:\albometrics-web`): React 19, Vite, Tailwind CSS v4, React Router DOM v7, Vitest, Testing Library.
- Backend (`c:\albometrics-api`): Node.js 22+, Express 5, libSQL/Turso (`@libsql/client`), Zod, JWT (`jsonwebtoken` + `bcryptjs`) con `tokenVersion`, `helmet`, CORS por `FRONTEND_URL` y `express-rate-limit`. Sin Swagger: endpoints documentados en su `README.md`.
- Integracion y Roles (RBAC): Cliente HTTP `fetch` (`src/services/api.js`), persistencia JWT (`GET /api/v1/auth/me`) y 3 roles (`ADMIN`, `CUERPO_TECNICO`, `ANALISTA_LECTURA`).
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
