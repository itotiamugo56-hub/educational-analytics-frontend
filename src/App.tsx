import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './design-tokens/ThemeProvider';
import { ToastProvider } from './components/ui/overlays/ToastProvider';
import { QueryProvider } from './providers/QueryProvider';
import { ComponentTestPage } from './pages/ComponentTestPage';
import APITestPage from './pages/APITestPage';
import { AuthSetupPage } from './pages/AuthSetupPage';
import { APIDebugPage } from './pages/APIDebugPage';
import { DataSeederPage } from './pages/DataSeederPage';
import { StudentAnalytics } from './screens/StudentAnalytics';
import { ClassAnalytics } from './screens/ClassAnalytics';
import { SchoolIntelligence } from './screens/SchoolIntelligence';
import { Settings } from './screens/Settings';
import { Ingestion } from './screens/Ingestion';
import { Landing } from './pages/Landing';
import { DashboardLayout } from './layouts/DashboardLayout';

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <QueryProvider>
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="transition-smooth">
              <Routes>
                {/* Landing Page - New Default */}
                <Route path="/" element={<Landing />} />
                
                {/* Universal Dashboard - Post Authentication Landing */}
                <Route path="/dashboard" element={<DashboardLayout />} />
                
                {/* Main Workspaces */}
                <Route path="/student/:studentId" element={<StudentAnalytics />} />
                <Route path="/classes/:classId" element={<ClassAnalytics />} />
                <Route path="/school-intelligence" element={<SchoolIntelligence />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/ingestion" element={<Ingestion />} />
                
                {/* Test & Debug Pages */}
                <Route path="/components" element={<ComponentTestPage />} />
                <Route path="/api-setup" element={<AuthSetupPage />} />
                <Route path="/api-test" element={<APITestPage />} />
                <Route path="/api-debug" element={<APIDebugPage />} />
                <Route path="/seed-data" element={<DataSeederPage />} />

                {/* Catch all - redirect to landing */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </BrowserRouter>
        </QueryProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;