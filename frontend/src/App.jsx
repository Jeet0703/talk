import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ROLES } from './utils/constants';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import RuleManagementPage from './pages/admin/RuleManagementPage';
import UserManagementPage from './pages/admin/UserManagementPage';

import InspectorDashboard from './pages/inspector/InspectorDashboard';
import ProductScanPage from './pages/inspector/ProductScanPage';
import ImageUploadPage from './pages/inspector/ImageUploadPage';
import OcrResultsPage from './pages/inspector/OcrResultsPage';
import DeclarationVerifyPage from './pages/inspector/DeclarationVerifyPage';
import ComplianceResultsPage from './pages/inspector/ComplianceResultsPage';
import InspectionDetailsPage from './pages/inspector/InspectionDetailsPage';
import InspectionHistoryPage from './pages/inspector/InspectionHistoryPage';
import PdfReportPreviewPage from './pages/inspector/PdfReportPreviewPage';

import ConsumerDashboard from './pages/consumer/ConsumerDashboard';
import ProfileSettingsPage from './pages/shared/ProfileSettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/rules" element={<RuleManagementPage />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>
        </Route>

        {/* Inspector + Admin Inspection Workspace Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.INSPECTOR, ROLES.ADMIN]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/inspector" element={<InspectorDashboard />} />
            <Route path="/inspector/scan" element={<ProductScanPage />} />
            <Route path="/inspector/upload" element={<ImageUploadPage />} />
            <Route path="/inspector/ocr" element={<OcrResultsPage />} />
            <Route path="/inspector/verify" element={<DeclarationVerifyPage />} />
            <Route path="/inspector/compliance" element={<ComplianceResultsPage />} />
            <Route path="/inspector/history" element={<InspectionHistoryPage />} />
            <Route path="/inspector/reports" element={<PdfReportPreviewPage />} />
            <Route path="/inspector/inspections/:id" element={<InspectionDetailsPage />} />
            <Route path="/inspector/inspections/:id/ocr" element={<OcrResultsPage />} />
            <Route path="/inspector/inspections/:id/verify" element={<DeclarationVerifyPage />} />
            <Route path="/inspector/inspections/:id/compliance" element={<ComplianceResultsPage />} />
            <Route path="/inspector/inspections/:id/report" element={<PdfReportPreviewPage />} />
          </Route>
        </Route>

        {/* Consumer Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.CONSUMER]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/consumer" element={<ConsumerDashboard />} />
          </Route>
        </Route>

        {/* Shared Authenticated Profile & Settings */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.INSPECTOR, ROLES.CONSUMER]} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/settings" element={<ProfileSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
