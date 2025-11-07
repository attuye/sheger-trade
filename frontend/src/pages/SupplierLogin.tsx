import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Store } from "lucide-react";
import { toast } from "sonner";
import { useTenant } from "@/context/TenantContext";
import axios from "axios";

const SupplierLogin = () => {
  const tenant = useTenant();
  const agentName = tenant?.name;
  const { agentDomain } = useParams();
  const navigate = useNavigate();
  // const agentName = "Sheger Mart"; // In production, fetch from backend based on agentId

  const [credentials, setCredentials] = useState({ email: "", password: "" });

  // const handleLogin = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   // Integrate with backend API
  //   toast.success("Welcome back!");
  //   navigate(`/${agentDomain}/supplier-dashboard`);
  // };
  

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/auth/supplier/login`,
        {
          email: credentials.email,
          password: credentials.password,
          agent_domain: agentDomain,
        }
      );

      const { access_token, supplier } = response.data;

      // Store token and supplier info
      localStorage.setItem("token", access_token);
      // localStorage.setItem("supplier_id", supplier.id);
      // localStorage.setItem("supplier_email", supplier.email);

      toast.success("Welcome back!");
      navigate(`/${agentDomain}/supplier-dashboard`);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Login failed");
      console.error("Supplier login error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          to={`/${agentDomain}`}
          className="inline-flex items-center text-primary hover:text-primary-dark mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Storefront
        </Link>

        <Card className="shadow-lg animate-fade-in">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-gradient-hero rounded-lg flex items-center justify-center">
              <Store className="text-primary-foreground w-8 h-8" />
            </div>
            <CardTitle className="text-2xl">Supplier Login</CardTitle>
            <CardDescription>
              Manage your products at {agentName}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="supplier@business.com"
                  value={credentials.email}
                  onChange={(e) =>
                    setCredentials({ ...credentials, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    to={`/${agentDomain}/forgot-password`}
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={credentials.password}
                  onChange={(e) =>
                    setCredentials({ ...credentials, password: e.target.value })
                  }
                  required
                />
              </div>

              <Button type="submit" className="w-full" size="lg" variant="hero">
                Sign In
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  to={`/${agentDomain}/register-supplier`}
                  className="text-primary hover:underline"
                >
                  Register as supplier
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SupplierLogin;
