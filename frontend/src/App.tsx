// frontend/src/App.tsx
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import Index from "./pages/Index";
import Login from "./pages/AgentLogin";
import RegisterAgent from "./pages/RegisterAgent";
import AgentDashboard from "./pages/AgentDashboard";
import AgentProducts from "./pages/AgentProducts";
import SupplierDetails from "./pages/SupplierDetails";
import ProductDetails from "./pages/ProductDetails";
import AgentSuppliers from "./pages/AgentSuppliers";
import Storefront from "./pages/Storefront";
import SupplierRegister from "./pages/SupplierRegister";
import CustomerRegister from "./pages/CustomerRegister";
import CustomerLogin from "./pages/CustomerLogin";
import SupplierLogin from "./pages/SupplierLogin";
import SupplierDashboard from "./pages/SupplierDashboard";
import NotFound from "./pages/NotFound";
import TenantLayout from "./layouts/TenantLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CartProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* <Route path="/" element={<Index />} /> */}
            <Route path="/" element={<Storefront />} />
            <Route path="/login-agent" element={<Login />} />
            <Route path="/register-agent" element={<RegisterAgent />} />
            <Route path="/agent-dashboard" element={<AgentDashboard />} />
            <Route path="/agent-products" element={<AgentProducts />} />
            <Route path="/agent-suppliers" element={<AgentSuppliers />} />
            <Route path="/supplier/:supplierId" element={<SupplierDetails />} />
            <Route path="/product/:productId" element={<ProductDetails />} />

            {/* Multi-tenant routes - agent storefronts */}
            <Route
              path="/:agentDomain"
              element={
                <TenantLayout>
                  <Storefront />
                </TenantLayout>
              }
            />
            <Route
              path="/:agentDomain/register-supplier"
              element={
                <TenantLayout>
                  <SupplierRegister />
                </TenantLayout>
              }
            />
            <Route
              path="/:agentDomain/register-customer"
              element={
                <TenantLayout>
                  <CustomerRegister />
                </TenantLayout>
              }
            />
            <Route
              path="/:agentDomain/login-customer"
              element={
                <TenantLayout>
                  <CustomerLogin />
                </TenantLayout>
              }
            />
            <Route
              path="/:agentDomain/login-supplier"
              element={
                <TenantLayout>
                  <SupplierLogin />
                </TenantLayout>
              }
            />
            <Route
              path="/:agentDomain/supplier-dashboard"
              element={
                <TenantLayout>
                  <SupplierDashboard />
                </TenantLayout>
              }
            />
            {/* <Route path="/:agentDomain" element={<Storefront />} />
          <Route path="/:agentDomain/register-supplier" element={<SupplierRegister />} />
          <Route path="/:agentDomain/register-customer" element={<CustomerRegister />} />
          <Route path="/:agentDomain/login-customer" element={<CustomerLogin />} />
          <Route path="/:agentDomain/login-supplier" element={<SupplierLogin />} />
          <Route path="/:agentDomain/supplier-dashboard" element={<SupplierDashboard />} /> */}

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </CartProvider>
  </QueryClientProvider>
);

export default App;
