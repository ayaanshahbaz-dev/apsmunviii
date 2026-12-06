import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PortalHub } from './pages/PortalHub';
import { RoleLoginPage } from './pages/RoleLoginPage';
import { CommandPortal } from './pages/CommandPortal';
import { DepartmentPortal } from './pages/DepartmentPortal';
import { HRPanel } from './pages/HRPanel';
import { FinancePanel } from './pages/FinancePanel';
import { PublicRegistrationPage } from './pages/PublicRegistrationPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Entry Points */}
          <Route path="/" element={<PortalHub />} />
          <Route path="/register" element={<PublicRegistrationPage />} />

          {/* Login Routes */}
          <Route path="/login" element={<RoleLoginPage />} />
          <Route path="/login/:role" element={<RoleLoginPage />} />

          {/* Executive Command Portal */}
          <Route
            path="/command"
            element={
              <ProtectedRoute allowedRoles={['dgi', 'president', 'vp']}>
                <CommandPortal />
              </ProtectedRoute>
            }
          />
          <Route path="/dgi" element={<Navigate to="/command" replace />} />

          {/* Department Director Portals */}
          <Route
            path="/dept/:slug"
            element={
              <ProtectedRoute allowedRoles={['director', 'hr', 'finance', 'dgi']}>
                <DepartmentPortal />
              </ProtectedRoute>
            }
          />

          {/* HR & Outreach Master Portal */}
          <Route
            path="/hr"
            element={
              <ProtectedRoute allowedRoles={['hr', 'dgi']}>
                <HRPanel />
              </ProtectedRoute>
            }
          />

          {/* Finance & Registrations Portal */}
          <Route
            path="/finance"
            element={
              <ProtectedRoute allowedRoles={['finance', 'dgi']}>
                <FinancePanel />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
