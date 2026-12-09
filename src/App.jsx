import { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { clienteConsultas } from './services/consultas';
import Login from './views/Login';
import Layout from './components/Layout';
import RutaPrivada from './components/RutaPrivada';

// vistas internas con carga diferida por ruta
const Dashboard = lazy(() => import('./views/Dashboard'));
const Plantel = lazy(() => import('./views/Plantel'));
const Rendimiento = lazy(() => import('./views/Rendimiento'));
const Formaciones = lazy(() => import('./views/Formaciones'));
const Calendario = lazy(() => import('./views/Calendario'));
const CentroMedico = lazy(() => import('./views/CentroMedico'));
const Soporte = lazy(() => import('./views/Soporte'));
const Cuenta = lazy(() => import('./views/Cuenta'));

const App = () => {
  return (
    <QueryClientProvider client={clienteConsultas}>
      <BrowserRouter>
        <Routes>
          {/* la raiz manda al login (que ofrece el demo visual y el acceso con cuenta) */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* login, no lleva menu */}
          <Route path="/login" element={<Login />} />

          {/* pantallas internas: solo entran sesiones validas (reales o demo), el suspense vive dentro del layout */}
          <Route element={<RutaPrivada />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/plantel" element={<Plantel />} />
              <Route path="/rendimiento" element={<Rendimiento />} />
              <Route path="/formaciones" element={<Formaciones />} />
              <Route path="/calendario" element={<Calendario />} />
              <Route element={<RutaPrivada rolesPermitidos={["ADMIN", "CUERPO_TECNICO"]} />}>
                <Route path="/medico" element={<CentroMedico />} />
              </Route>
              <Route path="/soporte" element={<Soporte />} />
              <Route path="/cuenta" element={<Cuenta />} />
            </Route>
          </Route>

          {/* cualquier ruta inexistente vuelve al login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
