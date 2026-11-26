import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PortalHub } from './pages/PortalHub';
import { RoleLoginPage } from './pages/RoleLoginPage';
import { DGIPanel } from './pages/DGIPanel';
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

          {/* Dedicated Role Login Pages */}
          <Route path="/login/dgi" element={<RoleLoginPage role="dgi" />} />
          <Route path="/login/hr" element={<RoleLoginPage role="hr" />} />
          <Route path="/login/finance" element={<RoleLoginPage role="finance" />} />

          {/* Protected Internal Panels */}
          <Route
            path="/dgi"
            element={
              <ProtectedRoute allowedRole="dgi">
                <DGIPanel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hr"
            element={
              <ProtectedRoute allowedRole="hr">
                <HRPanel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance"
            element={
              <ProtectedRoute allowedRole="finance">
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
