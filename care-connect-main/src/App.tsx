import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";
import PatientDashboard from "./pages/patient/Dashboard";
import PatientAppointments from "./pages/patient/Appointments";
import PatientNotifications from "./pages/patient/Notifications";
import PatientSettings from "./pages/patient/Settings";
import PatientPrescriptions from "./pages/patient/Prescriptions";
import PatientHealthRecords from "./pages/patient/HealthRecords";
import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorNotifications from "./pages/doctor/Notifications";
import DoctorSettings from "./pages/doctor/Settings";
import DoctorPrescriptions from "./pages/doctor/Prescriptions";
import DoctorSchedule from "./pages/doctor/Schedule";

const queryClient = new QueryClient();

// Protected Route Component
function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole: 'patient' | 'doctor' }) {
  const { isAuthenticated, user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  if (user?.role !== allowedRole) {
    return <Navigate to={user?.role === 'doctor' ? '/doctor' : '/patient'} replace />;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/auth" element={<AuthPage />} />
      
      {/* Patient Routes */}
      <Route 
        path="/patient" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/patient/appointments" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientAppointments />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/patient/notifications" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientNotifications />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/patient/settings" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientSettings />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/patient/prescriptions" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientPrescriptions />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/patient/records" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientHealthRecords />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/patient/*" 
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientDashboard />
          </ProtectedRoute>
        } 
      />
      
      {/* Doctor Routes */}
      <Route 
        path="/doctor" 
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctor/notifications" 
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorNotifications />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctor/settings" 
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorSettings />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctor/prescriptions" 
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorPrescriptions />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctor/schedule" 
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorSchedule />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/doctor/*" 
        element={
          <ProtectedRoute allowedRole="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        } 
      />
      
      {/* Catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
