import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage, VerifyEmailPage } from './pages/auth/ResetPasswordPage';

// Authenticated Shell & Workspace Pages
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/employee/DashboardPage';
import { TripsListPage } from './pages/employee/TripsListPage';
import { TripNewPage } from './pages/employee/TripNewPage';
import { TripDetailsPage, TripEditPage } from './pages/employee/TripDetailsPage';
import { SubmissionsListPage } from './pages/submissions/SubmissionsListPage';
import { SubmissionNewPage } from './pages/submissions/SubmissionNewPage';
import { SubmissionDetailsPage } from './pages/submissions/SubmissionDetailsPage';
import { ManagerApprovalsPage } from './pages/manager/ManagerApprovalsPage';
import { FinanceDashboardPage } from './pages/finance/FinanceDashboardPage';
import { DisbursementBatchesListPage } from './pages/finance/DisbursementBatchesListPage';
import { DisbursementBatchNewPage } from './pages/finance/DisbursementBatchNewPage';
import { DisbursementBatchDetailsPage } from './pages/finance/DisbursementBatchDetailsPage';
import { PoliciesListPage } from './pages/policies/PoliciesListPage';
import { AuditLogsPage } from './pages/compliance/AuditLogsPage';
import { OrganizationSettingsPage } from './pages/admin/OrganizationSettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/signup" element={<SignupPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
            <Route path="/auth/verify-email" element={<VerifyEmailPage />} />

            {/* Authenticated Multi-Tenant Application Shell */}
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />

              {/* Employee & Trips */}
              <Route path="trips" element={<TripsListPage />} />
              <Route path="trips/new" element={<TripNewPage />} />
              <Route path="trips/:id" element={<TripDetailsPage />} />
              <Route path="trips/:id/edit" element={<TripEditPage />} />

              {/* Reimbursement Reports */}
              <Route path="submissions" element={<SubmissionsListPage />} />
              <Route path="submissions/new" element={<SubmissionNewPage />} />
              <Route path="submissions/:id" element={<SubmissionDetailsPage />} />

              {/* Manager Workflow */}
              <Route path="manager/approvals" element={<ManagerApprovalsPage />} />

              {/* Finance & Treasury */}
              <Route path="finance" element={<FinanceDashboardPage />} />
              <Route path="finance/batches" element={<DisbursementBatchesListPage />} />
              <Route path="finance/batches/new" element={<DisbursementBatchNewPage />} />
              <Route path="finance/batches/:id" element={<DisbursementBatchDetailsPage />} />

              {/* Policies & Rates */}
              <Route path="policies" element={<PoliciesListPage />} />

              {/* Compliance & Audit Logs */}
              <Route path="compliance/audit" element={<AuditLogsPage />} />

              {/* Admin & Organization Settings */}
              <Route path="admin/settings" element={<OrganizationSettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
