// frontend/src/pages/SupplierRegister.tsx
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Package, Store } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useTenant } from "@/context/TenantContext";

const SupplierRegister = () => {
  const tenant = useTenant();
  const { agentDomain } = useParams(); // Get agent domain from URL
  const navigate = useNavigate();
  const agentName = tenant?.name;

  const [formData, setFormData] = useState({
    companyName: "",
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  if (!tenant) return <p>Loading tenant info...</p>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/agents/${agentDomain}/supplier/register`,
        {
          company_name: formData.companyName,
          full_name: formData.fullName,
          email: formData.email,
          phone_number: formData.phone,
          address: formData.address,
          password: formData.password,
          confirm_password: formData.confirmPassword,
        }
      );

      toast.success(
        `Registration successful! Please log in to continue on ${agentName}.`
      );

      console.log("Supplier registered:", response.data);

      // ✅ Redirect supplier to login page after short delay
      setTimeout(() => {
        navigate(`/${agentDomain}/login-supplier`);
      }, 1500);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Registration failed");
      console.error("Registration error:", error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <div className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <Link
            to={`/${agentDomain || "sheger-mart"}`}
            className="inline-flex items-center text-primary-foreground hover:text-ethiopian-yellow transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Storefront
          </Link>
          <div className="flex items-center space-x-3">
            <Store className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Become a Supplier</h1>
              <p className="text-primary-foreground/90">
                Join {agentName}'s marketplace
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <Card className="shadow-lg animate-fade-in">
            <CardHeader>
              <CardTitle className="text-2xl">Supplier Registration</CardTitle>
              <CardDescription>
                Fill in your business details to start selling on {agentName}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Business Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center">
                    <Package className="w-5 h-5 mr-2 text-primary" />
                    Business Information
                  </h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input
                        id="companyName"
                        name="companyName"
                        placeholder="Your Company Name"
                        value={formData.companyName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">
                    Contact Information
                  </h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="business@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+251 912 345 678"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Business Address *</Label>
                    <Input
                      id="address"
                      name="address"
                      placeholder="Street, City, Region"
                      value={formData.address}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Account Security */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">
                    Account Security
                  </h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">
                        Confirm Password *
                      </Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    variant="hero"
                  >
                    Submit Application
                  </Button>

                  <p className="text-sm text-center text-muted-foreground mt-2">
                    Already have an account?{" "}
                    <Link
                      to={`/${agentDomain || "sheger-mart"}/login-supplier`}
                      className="text-primary hover:underline font-medium"
                    >
                      Sign in here
                    </Link>
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SupplierRegister;
