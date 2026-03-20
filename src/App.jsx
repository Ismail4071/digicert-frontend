import { Routes, Route, Navigate } from "react-router-dom";

// Auth pages
import Home            from "./pages/Home/Home";
import Login           from "./pages/Auth/Login";
import AdminLogin      from "./pages/Auth/Adminlogin";
import Register        from "./pages/Auth/Register";
import ForgotPassword  from "./pages/Auth/ForgotPassword";

// Layout
import Layout          from "./components/layout/Layout";
import ProtectedRoute  from "./components/ProtectedRoute";

// User pages
import Dashboard          from "./pages/User/Dashboard";
import MyCertificates     from "./pages/User/MyCertificates";
import RequestCertificate from "./pages/User/RequestCertificate";
import CorrectionRequest  from "./pages/User/CorrectionRequest";
import Profile            from "./pages/User/Profile";

// Admin pages
import AdminDashboard    from "./pages/Admin/AdminDashboard";
import VerifyRequests    from "./pages/Admin/VerifyRequests";
import IssueCertificate  from "./pages/Admin/IssueCertificate";
import AuditLogs         from "./pages/Admin/AuditLogs";

// Public
import VerifyCertificate from "./pages/Verify/VerifyCertificate";

function App() {
  return (
    <Routes>
      {/* ── Public ── */}
      <Route path="/"                element={<Home />} />
      <Route path="/login"           element={<Login />} />
      <Route path="/admin-login"     element={<AdminLogin />} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify"          element={<VerifyCertificate />} />

      {/* ── User routes — Layout wrap ── */}
      <Route element={<ProtectedRoute role="user"><Layout /></ProtectedRoute>}>
        <Route path="/user/dashboard"           element={<Dashboard />} />
        <Route path="/user/my-certificates"     element={<MyCertificates />} />
        <Route path="/user/request-certificate" element={<RequestCertificate />} />
        <Route path="/user/correction-request"  element={<CorrectionRequest />} />
        <Route path="/user/profile"             element={<Profile />} />
      </Route>

      {/* ── Admin routes — Layout wrap ── */}
      <Route element={<ProtectedRoute role="admin"><Layout /></ProtectedRoute>}>
        <Route path="/admin/dashboard"         element={<AdminDashboard />} />
        <Route path="/admin/verify-requests"   element={<VerifyRequests />} />
        <Route path="/admin/issue-certificate" element={<IssueCertificate />} />
        <Route path="/admin/audit-logs"        element={<AuditLogs />} />
      </Route>

      {/* ── Catch all ── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;