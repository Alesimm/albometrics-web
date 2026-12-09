# TASK_SPEC.md — AlboMetrics v2 (Plan Maestro Ejecutable)

## Repositorios y Rutas Reales Activas
- **Frontend (`Alesimm/albometrics-web`):** `c:\albometrics-web` (React 19.2, Vite 8.3, React Router DOM 7.18, Tailwind CSS 4.3, Vitest 5.1)
- **Backend (`Alesimm/albometrics-api`):** `c:\albometrics-api` (Node.js ESM, Express 4.21 -> migrar a Express 5, `sql.js` -> migrar a `@libsql/client` / Turso, `node:test`)
- *(Los repositorios `albometrics-v1-web`, `albometrics-v1-api`, `albometrics-prototype` y `albometrics-api-java-legacy` son archivo histórico/v1 y NO se tocan.)*

---

## Decisiones Aprobadas por el Propietario (Arquitectura Cerrada)
1. **Datos reales vs. propios (Híbrido):** Las APIs externas sincronizan datos objetivos del club (plantel, dorsales, edad, fotos, fixture, resultados, tabla, noticias) vinculados por `externalId`. La gestión táctica y clínica propia de AlboMetrics (directrices, formaciones, centro médico, soporte, roles) permanece editable en nuestra BD.
2. **APIs de fútbol ($0 sin tarjeta, arranque rápido):**
   - Estrategia rápida y resiliente: combinar fuentes sin fricción/tarjeta (ej. endpoints públicos ESPN `soccer/chi.1`, RSS Google News Colo-Colo, TheSportsDB para escudos) y validar API-Football (100 req/día gratis) con un script rápido al iniciar la Fase 2.
   - Todo pasa por backend con `external_cache` en BD + TTL diferenciados + `api_quota` (tope duro 80%) + `circuitBreaker` + fallback a último snapshot válido o seed. Nunca rompe la UI ni consume cuota de más.
3. **Infraestructura $0:** Vercel Hobby (Frontend) + Render Free (Backend) + Turso libSQL (Base de datos SQLite en la nube; `:memory:` o archivo local en dev/tests).
4. **Limpieza de herramientas innecesarias y estrategia de pruebas:**
   - **Eliminar herramientas redundantes/pesadas que no aportan en producción:**
     - Evaluar y eliminar `swagger-ui-express` + `src/config/swagger.js` (reemplazándolo por documentación limpia en `README.md` / endpoints tipados con Zod o JSON OpenAPI estático sin UI pesada en runtime, salvo que se justifique dejar solo un JSON liviano).
     - Eliminar `tailwind.config.js` y `autoprefixer` en `c:\albometrics-web` si son código muerto bajo Tailwind v4 (`@tailwindcss/postcss` / `@tailwindcss/vite`), unificando con `@tailwindcss/vite` si es más limpio.
     - Reemplazar `sql.js` (que reescribe el `.db` entero en cada escritura) por `@libsql/client`.
     - Eliminar duplicación de datos (`src/data/*` pasa a ser exclusivamente el sandbox del Modo Demo Visual).
   - **Mejor estrategia de pruebas:**
     - Backend (`node:test`): separar pruebas unitarias rápidas (validadores Zod, `quotaGuard`, `circuitBreaker`, servicios con fetch mockeado) de pruebas de integración HTTP sobre `libSQL :memory:` (auth, RBAC, rate limit 429, privacidad de soporte, bloqueo por intentos).
     - Frontend (`Vitest` + Testing Library): mocks limpios de red / `DemoAdapter`, pruebas de cambio de rol en demo, flujos CRUD clave y validaciones, manteniendo el 100% de la suite en verde sin delays artificiales (`setTimeout` de 1.85s en Login fuera).
5. **Sesión y seguridad:** `Authorization: Bearer` en `sessionStorage` + TTL 2h + `tokenVersion` en usuario (incrementable en logout global / cambio de clave) + `helmet` + CSP estricta + CORS por `FRONTEND_URL` + `express-rate-limit` + `bcryptjs` asíncrono (`bcrypt.compare`) + bloqueo progresivo ante fuerza bruta.
6. **Cuentas reales:** Solo `ADMIN` inicial creado desde variables de entorno (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`) + gestión/creación de cuentas exclusivamente por `ADMIN` (sin registro público abierto). Cero contraseñas demo en el código fuente o READMEs públicos.
7. **Modo Demo Visual (1 clic):** Acceso instantáneo sin backend (`0ms` aunque Render esté dormido) usando `DemoAdapter` en `sessionStorage`, selector de rol en vivo (`ADMIN`, `CUERPO_TECNICO`, `ANALISTA_LECTURA`), badge visible `MODO DEMO VISUAL`, botón `Reiniciar demo`, y refresco opcional de solo lectura desde snapshot público (nunca expone emails, soporte ni fichas médicas).
8. **Cold Start sin gastar cuota:** NO usar cron ping 24/7 (para no acercarse nunca a las 750h/mes de Render). Asumir el cold start con un hook `useBackendStatus` y banner elegante `"Despertando servidor..."`, mientras la Demo Visual abre al instante.

---

## Plan de Ejecución por Fases
- **Fase 1 (Backend Seguridad + Limpieza + Turso/libSQL + CI mínimo):**
  - Migrar a Express 5 + `@libsql/client` + Zod + `helmet` + `express-rate-limit` + `bcrypt.compare` async + `tokenVersion` + privacidad en `/soporte`.
  - Eliminar dependencias/archivos innecesarios (`swagger-ui-express` / `swagger.js` si no se mantiene, `tailwind.config.js` / `autoprefixer` en front, `sql.js` en back).
  - Separar arquitectura en capas (`routes`, `controllers`, `services`, `repositories`, `validators`).
  - Agregar `.github/workflows/ci.yml` en ambos repositorios y `.env.example` limpio en ambos.
- **Fase 2 (APIs Externas Gratuitas + Caché + Limitadores + Fallback)** — implementada en `albometrics-api`: ESPN (plantel, fixture, resultados, tabla) + Google News RSS, sin API key. TheSportsDB se descartó (su clave gratuita fue deshabilitada; los escudos salen de ESPN) y API-Football quedó fuera por requerir registro.
- **Fase 3 (Frontend: Modo Demo Visual + Acceso Real Seguro + TanStack Query)** — implementada: adaptador `src/demo`, `useRecurso`, sesión en `sessionStorage`, pantalla `/cuenta`.
- **Fase 4 (Salto Visual UI/UX Premium + `@dnd-kit` táctil + Skeletons + Refactor de vistas <400 líneas)** — implementada: skeletons, estados de error con reintento, vistas divididas en `src/features`. La pizarra resuelve el uso táctil con sustitución por toques, sin agregar `@dnd-kit`.
- **Fase 5 (Despliegue Online $0 en Turso + Render + Vercel + Portafolio GitHub)** — configuración lista (`render.yaml`, `vercel.json`, guías en los README). Pendiente del propietario: crear la base en Turso, el servicio en Render y el proyecto en Vercel con sus variables de entorno.

## Regla de Trabajo
- Ejecuta **una fase a la vez**, verificando pruebas (`npm test`, `npm run lint`, `npm run build`) después de los cambios.
- **No hagas `git commit` ni `git push` sin autorización explícita del usuario.**
