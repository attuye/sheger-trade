import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Users,
  Package,
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Store,
  Settings,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const AgentDashboard = () => {
  const navigate = useNavigate();
  const [agentName, setAgentName] = useState("");
  const [agentDomain, setAgentDomain] = useState("");
  useEffect(() => {
    const name = localStorage.getItem("tenant_name");
    const domain = localStorage.getItem("tenant_domain");
    if (name) setAgentName(name);
    if (domain) setAgentDomain(domain);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login-agent");
  };
  const stats = [
    {
      title: "Total Revenue",
      value: "ETB 245,000",
      change: "+12.5%",
      icon: DollarSign,
      trend: "up",
    },
    {
      title: "Active Suppliers",
      value: "24",
      change: "+3",
      icon: Users,
      trend: "up",
    },
    {
      title: "Total Products",
      value: "1,234",
      change: "+45",
      icon: Package,
      trend: "up",
    },
    {
      title: "Orders This Month",
      value: "567",
      change: "+23%",
      icon: ShoppingCart,
      trend: "up",
    },
  ];

  const recentSuppliers = [
    {
      name: "Abebe Enterprises",
      products: 45,
      status: "Active",
      joined: "2 days ago",
    },
    {
      name: "Tigist Trading",
      products: 32,
      status: "Pending",
      joined: "5 days ago",
    },
    {
      name: "Mekonen Goods",
      products: 67,
      status: "Active",
      joined: "1 week ago",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <div className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Agent Dashboard</h1>
              <p className="text-primary-foreground/90">
                Welcome back, {agentName}!
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="accent"
                size="lg"
                onClick={() => window.open(`/${agentDomain}`)}
              >
                <Store className="mr-2 w-5 h-5" />
                View Storefront
              </Button>
              <Button variant="accent" size="lg" onClick={handleLogout}>
                <LogOut className="mr-2 w-5 h-5" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card
              key={index}
              className="hover:shadow-md transition-shadow animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-primary`}>
                    <stat.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <span className="text-sm font-medium text-accent flex items-center">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {stat.change}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-1">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Suppliers */}
          <Card className="animate-fade-in" style={{ animationDelay: "400ms" }}>
            <CardHeader>
              <CardTitle>Recent Supplier Registrations</CardTitle>
              <CardDescription>
                Review and approve new suppliers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSuppliers.map((supplier, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/5 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-foreground">
                        {supplier.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {supplier.products} products • {supplier.joined}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          supplier.status === "Active"
                            ? "bg-accent/20 text-accent"
                            : "bg-ethiopian-yellow/20 text-ethiopian-yellow"
                        }`}
                      >
                        {supplier.status}
                      </span>
                      {supplier.status === "Pending" && (
                        <Button size="sm" variant="outline">
                          Review
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="animate-fade-in" style={{ animationDelay: "500ms" }}>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your marketplace</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full justify-start"
                variant="outline"
                size="lg"
                onClick={() => (window.location.href = "/agent-suppliers")}
              >
                <Users className="mr-3 w-5 h-5" />
                Manage Suppliers
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                size="lg"
                onClick={() => (window.location.href = "/agent-products")}
              >
                <Package className="mr-3 w-5 h-5" />
                View All Products
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                size="lg"
              >
                <ShoppingCart className="mr-3 w-5 h-5" />
                View Orders
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                size="lg"
              >
                <BarChart3 className="mr-3 w-5 h-5" />
                Analytics
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                size="lg"
              >
                <Settings className="mr-3 w-5 h-5" />
                Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
