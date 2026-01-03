import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { Settings, Truck, Home, LogOut, Users } from 'lucide-react';
import { useEffect } from 'react';
import { IStaticMethods } from 'preline/preline';

import VehicleList from './features/vehicles/vehicle-list';
import VehicleDetailPage from './features/vehicles/vehicle-detail';
import DriverList from './features/drivers/driver-list';
import SettingsPage from './features/settings/settings-page';
import LoginPage from './features/auth/login-page';
import TirePage from './features/tires/tire-page';
import { useAuthStore } from '../lib/auth.store';

// Declare preline globally
declare global {
  interface Window {
    HSStaticMethods: IStaticMethods;
  }
}

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = useAuthStore((state) => state.token);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function NavLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const location = window.location;
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    import('preline/preline').then((module) => {
      // Check if HSStaticMethods exists before calling autoInit
      if (window.HSStaticMethods) {
        window.HSStaticMethods.autoInit();
      }
    });
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:block">
        <div className="p-6 h-full flex flex-col">
          <h1 className="text-2xl font-bold text-blue-600 mb-8">VMS SaaS</h1>
          <nav className="space-y-2 flex-1">
            <NavLink to="/" icon={<Home size={20} />} label="Dashboard" />
            <NavLink to="/vehicles" icon={<Truck size={20} />} label="Vehicles" />
            <NavLink to="/drivers" icon={<Users size={20} />} label="Drivers" />
            {user?.enabledModules?.includes('tires') && (
              <NavLink to="/tires" icon={<div className="w-5 h-5 rounded-full border-2 border-current" />} label="Tires" />
            )}
            {user?.enabledModules?.includes('fuel') && (
              <NavLink to="/vehicles" icon={<div className="w-5 h-5 flex items-center justify-center font-bold">F</div>} label="Fuel" />
            )}
          </nav>
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <NavLink to="/settings" icon={<Settings size={20} />} label="Settings" />
            <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors text-left">
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Workspace</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user?.email}</span>
              <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 border flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold">
                {user?.role?.[0] || 'U'}
              </div>
            </div>
          </div>
        </header>
        <div className="p-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={
            <RequireAuth>
              <Layout>
                <Routes>
                  <Route path="/" element={<div className="p-8 text-center text-gray-500">Dashboard Concept (WIP)</div>} />
                  <Route path="/vehicles" element={<VehicleList />} />
                  <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
                  <Route path="/drivers" element={<DriverList />} />
                  <Route path="/tires" element={<TirePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </RequireAuth>
          } />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
