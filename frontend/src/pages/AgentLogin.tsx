// frontend/src/pages/Login.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Integrate with backend API
    try {
    const response = await axios.post(
      `${import.meta.env.VITE_PUBLIC_API_URL}/auth/agent/login`,
      {
        email: credentials.email,
        password: credentials.password,
      }
    );

    const { access_token, tenant_slug, tenant_name, tenant_domain } = response.data;
    
    if (!access_token || !tenant_slug) {
    throw new Error("Missing token or agent info");
  }

    // Store token (optional: localStorage or context)
    localStorage.setItem("token", access_token);
    localStorage.setItem("tenant_slug", tenant_slug);
    localStorage.setItem("tenant_name", tenant_name);
    localStorage.setItem("tenant_domain", tenant_domain);

    toast.success("Welcome back!");
    navigate("/agent-dashboard");
  } catch (error: any) {
    toast.error(error?.response?.data?.detail || "Login failed");
    console.error("Login error:", error);
  }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* <Link
          to="/"
          className="inline-flex items-center text-primary hover:text-primary-dark mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link> */}

        <Card className="shadow-lg animate-fade-in">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-gradient-hero rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-3xl">S</span>
            </div>
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>Sign in to your Agent account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="agent@company.com"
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
                  {/* <Link
                    to="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot?
                  </Link> */}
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

              {/* <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{" "}
                <Link to="/register-agent" className="text-primary hover:underline">
                  Register as Agent
                </Link>
              </p> */}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
