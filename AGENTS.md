# AGENTS.md — AlboMetrics

## Objetivo
Desarrollar y evolucionar **AlboMetrics**, proyecto personal de plataforma de gestión y analítica deportiva para Colo-Colo.
El proyecto es 100% personal y libre de restricciones académicas: se puede iterar, refactorizar, agregar nuevas funcionalidades, mejorar UX/UI, ampliar el backend o integrar servicios externos según las decisiones del propietario.

## Stack y herramientas del proyecto
- **Frontend (`c:\albometrics-web`):** React 19, Vite, React Router DOM (`src/App.jsx`), Tailwind CSS v4 (`@tailwindcss/vite`), TanStack Query v5. Una sola vía de datos: las pantallas usan `useRecurso` (`src/hooks`) y `api` (`src/services/api.js`); con sesión real hace `fetch` al backend y en el Modo Demo Visual responde el adaptador local `src/demo` con el mismo contrato REST. Vistas en `src/views` (contenedores) y componentes por módulo en `src/features` (cada archivo bajo 400 líneas).
- **Backend (`c:\albometrics-api`):** Node.js 22+, Express 5, libSQL/SQLite (`@libsql/client`; Turso en producción), validación Zod, autenticación JWT (`jsonwebtoken` + `bcryptjs`) con `tokenVersion`, `helmet`, CORS por lista blanca y `express-rate-limit`. Datos objetivos del club sincronizados desde fuentes públicas gratuitas (ESPN, Google News) con caché, cuota diaria y fallback (`src/external`). Endpoints documentados en su `README.md` (sin Swagger en runtime).
- **Roles RBAC actuales:** `ADMIN` (acceso total CRUD), `CUERPO_TECNICO` (gestión operativa táctica y médica) y `ANALISTA_LECTURA` (consulta + creación de tickets en Soporte).
- **Testing:** Vitest + React Testing Library + `jsdom` (`npm test` en frontend; las pantallas se montan con `renderVista` de `src/test/utilidades.jsx`, en modo demo) y `node:test` (`npm test` en backend).
- **Linter y Build:** ESLint (`npm run lint`) y Vite build (`npm run build`).
- **Control de versiones:** Git / GitHub (`albometrics-web` y `albometrics-api`).

## Reglas de trabajo
- Responde y explica en español, de forma directa y clara.
- Antes de editar, inspecciona los archivos relevantes y el estado de Git (`git status`).
- Mantén el código limpio, legible, modular y mantenible; evita complejidad innecesaria.
- No instales dependencias ni cambies versiones sin explicar el motivo y confirmar con el usuario.
- **Regla de Git:** No ejecutes `git commit`, `git push`, `git merge` ni comandos destructivos sin autorización explícita previa del usuario.
- No sobrescribas cambios locales del usuario sin avisar.
- Verifica siempre los cambios con las pruebas disponibles (`npm test`, `npm run lint`, `npm run build`) antes de declarar que algo funciona.
- No incluyas secretos, tokens, contraseñas reales ni credenciales sensibles en el código.

## Diseño e Identidad Visual
- **Identidad base:** Premium Brutalist deportivo, minimalista; fondos oscuros (`#050505`, `#0a0a0a`), alto contraste, tipografía clara, bordes definidos (`border-white/10`, `border-neutral-800`) y acentos medidos (dorado/ámbar, verde táctico, rojo alerta).
- **Pizarra táctica:** Fondo oscuro de alto contraste con líneas blancas nítidas.
- **Responsividad:** Diseño adaptable para móvil, tablet y escritorio.
- Libertad total para proponer mejoras de UX/UI, componentes modernos, formularios, animaciones sutiles o nuevas vistas cuando aporten valor real.

## Flujo de trabajo
1. Identifica el objetivo y los archivos implicados.
2. Revisa el código actual y `git status`.
3. Propón un plan breve si el cambio afecta arquitectura o varios módulos.
4. Implementa los cambios de forma limpia y ordenada.
5. Ejecuta verificaciones (`npm test`, `npm run lint`, `npm run build`).
6. Resume archivos cambiados, decisiones y resultados reales de pruebas.
