// frontend/src/pages/RegisterAgent.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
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
import { Navbar } from "@/components/Navbar";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const RegisterAgent = () => {
  const [formData, setFormData] = useState({
    companyName: "",
    email: "",
    phoneNumber: "",
    fullName: "",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/agents/register`,
        {
          company_name: formData.companyName,
          full_name: formData.fullName,
          email: formData.email,
          phone_number: formData.phoneNumber,
          password: formData.password,
          confirm_password: formData.confirmPassword,
        }
      );

      toast.success(
        "Registration successful! Check your email to verify your account."
      );
      console.log("Agent registered:", response.data);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Registration failed");
      console.error("Registration error:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const benefits = [
    "Your own branded marketplace",
    "Unlimited suppliers and products",
    "Advanced analytics dashboard",
    "24/7 priority support",
    "Custom domain support",
    "Mobile app included",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-subtle">
      <Navbar />

      <div className="flex-1 container mx-auto px-4 py-12">
        <Link
          to="/"
          className="inline-flex items-center text-primary hover:text-primary-dark mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Left Column - Benefits */}
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-4xl font-bold mb-4 text-foreground">
                Become an Agent
              </h1>
              <p className="text-lg text-muted-foreground">
                Launch your own marketplace and start connecting suppliers with
                customers today.
              </p>
            </div>

            <Card className="border-2 border-primary/20 bg-gradient-hero">
              <CardHeader>
                <CardTitle className="text-primary-foreground">
                  What's Included
                </CardTitle>
                <CardDescription className="text-primary-foreground/80">
                  Everything you need to run a successful marketplace
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <CheckCircle2 className="w-5 h-5 text-ethiopian-yellow flex-shrink-0 mt-0.5" />
                      <span className="text-primary-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="p-6 bg-accent/10 rounded-lg border border-accent/20">
              <p className="text-sm text-muted-foreground">
                🎉 <strong>Special Launch Offer:</strong> First 3 months free
                for early adopters!
              </p>
            </div>
          </div>

          {/* Right Column - Form */}
          <div className="animate-fade-in" style={{ animationDelay: "200ms" }}>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Create Your Account</CardTitle>
                <CardDescription>
                  Fill in your details to get started with ShegerTrade
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      placeholder="e.g., Sheger Mart"
                      value={formData.companyName}
                      onChange={handleChange}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      This will be your marketplace URL: shegertrade.com/
                      <strong>
                        {formData.companyName
                          .toLowerCase()
                          .replace(/\s+/g, "-") || "your-company"}
                      </strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="john@company.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phoneNumber"
                      name="phoneNumber"
                      type="tel"
                      placeholder="+251 912 345 678"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>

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
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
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

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    variant="hero"
                  >
                    Create Account
                  </Button>

                  <p className="text-sm text-center text-muted-foreground">
                    Already have an account?{" "}
                    <Link to="/login-agent" className="text-primary hover:underline">
                      Sign in
                    </Link>
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterAgent;
