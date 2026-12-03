import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './components/AdminLayout';
import { UniversityNoticeBanner } from './components/UniversityNoticeBanner';
import { CookieBanner } from './components/CookieBanner';

// Páginas Públicas
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { VerificarCorreoPage } from './pages/public/VerificarCorreoPage';
import { OlvidePasswordPage } from './pages/public/OlvidePasswordPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { MaintenancePage } from './pages/public/MaintenancePage';
import { NosotrosPage } from './pages/public/NosotrosPage';
import { UbicacionPage } from './pages/public/UbicacionPage';
import { CalendarioSaludPage } from './pages/public/CalendarioSaludPage';
import { AsistenteIaPage } from './pages/public/AsistenteIaPage';
import { TerminosPage } from './pages/public/TerminosPage';
import { PrivacidadPage } from './pages/public/PrivacidadPage';
import { CookiesPage } from './pages/public/CookiesPage';
import { LibroReclamacionesPage } from './pages/public/LibroReclamacionesPage';
import { DoctoresPage } from './pages/public/DoctoresPage';

// Páginas Cliente
import { ClientDashboard } from './pages/client/ClientDashboard';
import { MisCitasPage } from './pages/client/MisCitasPage';
import { PerfilPage } from './pages/client/PerfilPage';
import { DoctorDetailPage } from './pages/client/DoctorDetailPage';
import { TwoFactorSetupPage } from './pages/client/TwoFactorSetupPage';
import { NotificacionesPage } from './pages/client/NotificacionesPage';
import { SugerenciasPage } from './pages/client/SugerenciasPage';
import { PagosPage } from './pages/client/PagosPage';
import { ComprobantePage } from './pages/client/ComprobantePage';

// Páginas Doctor
import { DoctorAgendaPage } from './pages/doctor/DoctorAgendaPage';
import { DoctorDisponibilidadPage } from './pages/doctor/DoctorDisponibilidadPage';
import { DoctorComentariosPage } from './pages/doctor/DoctorComentariosPage';
import { DoctorPerfilPage } from './pages/doctor/DoctorPerfilPage';

// Páginas Admin
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminDoctoresPage } from './pages/admin/AdminDoctoresPage';
import { AdminCitasPage } from './pages/admin/AdminCitasPage';
import { AdminUsuariosPage } from './pages/admin/AdminUsuariosPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminNoticiasPage } from './pages/admin/AdminNoticiasPage';
import { AdminSugerenciasPage } from './pages/admin/AdminSugerenciasPage';
import { AdminCambiosTemporalesPage } from './pages/admin/AdminCambiosTemporalesPage';
import { AdminAuditoriaPage } from './pages/admin/AdminAuditoriaPage';
import { AdminAjustesPage } from './pages/admin/AdminAjustesPage';
import { AdminGananciasPage } from './pages/admin/AdminGananciasPage';

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRole="ADMIN">
    <AdminLayout>{children}</AdminLayout>
  </ProtectedRoute>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
        className="flex-grow flex flex-col"
      >
        <Routes location={location} key={location.pathname}>
          {/* Rutas Públicas */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/doctores" element={<DoctoresPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/verificar-correo" element={<VerificarCorreoPage />} />
          <Route path="/olvide-password" element={<OlvidePasswordPage />} />
          <Route path="/mantenimiento" element={<MaintenancePage />} />
          <Route path="/nosotros" element={<NosotrosPage />} />
          <Route path="/ubicacion" element={<UbicacionPage />} />
          <Route path="/calendario-salud" element={<CalendarioSaludPage />} />
          <Route path="/asistente-ia" element={<AsistenteIaPage />} />
          <Route path="/terminos" element={<TerminosPage />} />
          <Route path="/privacidad" element={<PrivacidadPage />} />
          <Route path="/cookies" element={<CookiesPage />} />
          <Route path="/libro-de-reclamaciones" element={<LibroReclamacionesPage />} />

          {/* Rutas Cliente */}
          <Route
            path="/cliente/dashboard"
            element={
              <ProtectedRoute requiredRole="CLIENTE">
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/doctor/:id"
            element={
              <ProtectedRoute requiredRole="CLIENTE">
                <DoctorDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/citas"
            element={
              <ProtectedRoute requiredRole="CLIENTE">
                <MisCitasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/notificaciones"
            element={
              <ProtectedRoute>
                <NotificacionesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/sugerencias"
            element={
              <ProtectedRoute requiredRole="CLIENTE">
                <SugerenciasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/pagos"
            element={
              <ProtectedRoute requiredRole="CLIENTE">
                <PagosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/pagos/:id/comprobante"
            element={
              <ProtectedRoute requiredRole="CLIENTE">
                <ComprobantePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/perfil"
            element={
              <ProtectedRoute>
                <PerfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seguridad/2fa"
            element={
              <ProtectedRoute>
                <TwoFactorSetupPage />
              </ProtectedRoute>
            }
          />

          {/* Rutas Doctor */}
          <Route
            path="/doctor/agenda"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorAgendaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/disponibilidad"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorDisponibilidadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/comentarios"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorComentariosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/perfil"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorPerfilPage />
              </ProtectedRoute>
            }
          />

          {/* Rutas Administrador */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminRoute>
                <AdminAnalyticsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/doctores"
            element={
              <AdminRoute>
                <AdminDoctoresPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/citas"
            element={
              <AdminRoute>
                <AdminCitasPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <AdminRoute>
                <AdminUsuariosPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/noticias"
            element={
              <AdminRoute>
                <AdminNoticiasPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/sugerencias"
            element={
              <AdminRoute>
                <AdminSugerenciasPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/cambios-temporales"
            element={
              <AdminRoute>
                <AdminCambiosTemporalesPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/auditoria"
            element={
              <AdminRoute>
                <AdminAuditoriaPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/ajustes"
            element={
              <AdminRoute>
                <AdminAjustesPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/ganancias"
            element={
              <AdminRoute>
                <AdminGananciasPage />
              </AdminRoute>
            }
          />

          {/* Ruta 404 personalizada */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-transparent text-slate-900 dark:text-slate-100 font-sans selection:bg-primary-500 selection:text-white transition-colors duration-200 relative">
            {/* Fondo temático en capas fijo por paleta y modo claro/oscuro */}
            <div aria-hidden="true" className="theme-bg-fixed" />
            <UniversityNoticeBanner />
            <Navbar />
            <main className="flex-grow flex flex-col">
              <AnimatedRoutes />
            </main>
            <Footer />
            <CookieBanner />
            <ToastContainer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
