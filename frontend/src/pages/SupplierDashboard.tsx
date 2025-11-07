// frontend/src/pages/SupplierDashboard.tsx
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Package,
  DollarSign,
  ShoppingCart,
  Edit,
  Trash2,
  LogOut,
  Upload
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useTenant } from "@/context/TenantContext";

interface Product {
  id: string;
  name: string;
  description: string;
  supplier_price: number;
  published: boolean;
  stock: number;
  extra_data: any;
  images: { url: string; position: number }[];
}

const SupplierDashboard = () => {
  const tenant = useTenant();
  const agentName = tenant?.name;
  const { agentDomain } = useParams();
  const { agentId } = useParams();
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.clear();
    navigate(`/${agentDomain}/login-supplier`);
  }
  // const agentName = "Sheger Mart";
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetchProducts();
  }, [agentId]);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    supplier_price: "",
    stock: "",
    images: "",
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      const supplierId = localStorage.getItem("supplier_id");

      const response = await axios.get(
        `${import.meta.env.VITE_PUBLIC_API_URL}/supplier/products`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(response.data.products);
    } catch (error: any) {
      toast.error("Failed to load products");
      console.error("Product fetch error:", error);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");
      
      const formData = new FormData();
      
      // Add product data as JSON string
      const productData = {
        name: newProduct.name,
        description: newProduct.description,
        supplier_price: Number.parseFloat(newProduct.supplier_price),
        stock: Number.parseInt(newProduct.stock),
        published: false,
      };
      formData.append('product_in', JSON.stringify(productData));
      
      // Add image file if selected
      if (selectedImage) {
        formData.append('images', selectedImage);
      }

      await axios.post(
        `${import.meta.env.VITE_PUBLIC_API_URL}/supplier/products`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      await fetchProducts(); // ✅ refresh the list from backend
      setNewProduct({
        name: "",
        description: "",
        supplier_price: "",
        stock: "",
        images: "",
      });
      setSelectedImage(null);
      setImagePreview(null);
      setIsAddProductOpen(false);
      toast.success("Product added successfully!");
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Failed to add product");
      console.error("Add product error:", error);
    }
  };
  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    toast.success("Product deleted successfully!");
  };

  const stats = [
    {
      label: "Total Products",
      value: products.length,
      icon: Package,
      color: "text-primary",
    },
    {
      label: "Total Revenue",
      value: "ETB 45,600",
      icon: DollarSign,
      color: "text-ethiopian-green",
    },
    {
      label: "Orders",
      value: "234",
      icon: ShoppingCart,
      color: "text-ethiopian-yellow",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Supplier Dashboard</h1>
              <p className="text-primary-foreground/90">
                Managing products at {agentName}
              </p>
            </div>
            <Button
              variant="outline"
              className="bg-background text-foreground hover:bg-background/90"
              onClick={handleLogout}
            >
              {/* <Link to={`/${agentId}/login-supplier`}> */}
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              {/* </Link> */}
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card
              key={index}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Products Section */}
        <Card className="animate-fade-in" style={{ animationDelay: "300ms" }}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>My Products</CardTitle>
                <CardDescription>Manage your product inventory</CardDescription>
              </div>
              <Dialog
                open={isAddProductOpen}
                onOpenChange={setIsAddProductOpen}
              >
                <DialogTrigger asChild>
                  <Button variant="hero">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                    <DialogDescription>
                      Fill in the product details below
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Product Name *</Label>
                        <Input
                          id="name"
                          value={newProduct.name}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              name: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={newProduct.description}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            description: e.target.value,
                          })
                        }
                        rows={3}
                        required
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price">Price (ETB) *</Label>
                        <Input
                          id="price"
                          type="number"
                          min="0"
                          step="0.01"
                          value={newProduct.supplier_price}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              supplier_price: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="stock">Stock Quantity *</Label>
                        <Input
                          id="stock"
                          type="number"
                          min="0"
                          value={newProduct.stock}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              stock: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="image-upload">Product Image (optional)</Label>
                      {imagePreview && (
                        <div className="mb-4">
                          <img 
                            src={imagePreview} 
                            alt="Preview" 
                            className="w-full h-48 object-cover rounded-lg"
                          />
                        </div>
                      )}
                      <Label htmlFor="image-upload" className="cursor-pointer">
                        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors">
                          <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            Click to upload product image
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {selectedImage ? selectedImage.name : "PNG, JPG up to 10MB"}
                          </p>
                        </div>
                      </Label>
                      <Input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddProductOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" variant="hero">
                        Add Product
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center space-x-3">
                          <img
                            src={
                              product.images[0]?.url 
                                ? `${import.meta.env.VITE_PUBLIC_API_URL}${product.images[0].url}`
                                : "/placeholder.png"
                            }
                            alt={product.name}
                            className="w-10 h-10 rounded object-cover"
                          />
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {product.description}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>ETB {product.supplier_price}</TableCell>
                      <TableCell>{product.stock}</TableCell>
                      <TableCell>
                        <Badge
                          variant={product.published ? "default" : "secondary"}
                        >
                          {product.published ? "Published" : "Unpublished"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SupplierDashboard;
