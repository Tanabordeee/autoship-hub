import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProcessProvider } from "@/contexts/ProcessContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProformaInvoice from "./pages/ProformaInvoice";
import Transactions from "./pages/Transactions";
import LCCheck from "./pages/LCCheck";
import Booking from "./pages/Booking";
import VehicleRegister from "./pages/VehicleRegister";
import SIGeneration from "./pages/SIGeneration";
import BLCheck from "./pages/BLCheck";
import BVCheck from "./pages/BVCheck";
import InsuranceCheck from "./pages/InsuranceCheck";
import CommercialInvoice from "./pages/CommercialInvoice";
import Bencer from "./pages/Bencer";
import Analytics from "./pages/Analytics";
import UserManagement from "./pages/UserManagement";
import AuditTrail from "./pages/AuditTrail";
import NotFound from "./pages/NotFound";
import { ChangeLanguageProvider } from "./contexts/ChangeLanguageContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <ProcessProvider>
          <ChangeLanguageProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/proforma-invoice" element={<ProformaInvoice />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/lc-check" element={<LCCheck />} />
                <Route path="/booking" element={<Booking />} />
                <Route path="/vehicle-register" element={<VehicleRegister />} />
                <Route path="/si-generation" element={<SIGeneration />} />
                <Route path="/bl-check" element={<BLCheck />} />
                <Route path="/bv-check" element={<BVCheck />} />
                <Route path="/insurance-check" element={<InsuranceCheck />} />
                <Route path="/commercial-invoice" element={<CommercialInvoice />} />
                <Route path="/bencer" element={<Bencer />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/users" element={<UserManagement />} />
                <Route path="/audit-trail" element={<AuditTrail />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ChangeLanguageProvider>
        </ProcessProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
