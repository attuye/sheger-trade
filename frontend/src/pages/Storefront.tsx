import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, Star, Filter, Loader2 } from "lucide-react";
import { useTenant } from "@/context/TenantContext";
import { useCart } from "@/context/CartContext";
import { CartSheet } from "@/components/CartSheet";
import { toast } from "@/hooks/use-toast";

interface Product {
  id: string;
  name: string;
  description?: string;
  supplier_price: number;
  agent_price?: number | null;
  stock: number;
  published: boolean;
  images: { id: string; url: string; position?: number | null }[];
  supplier: { id: string; company_name: string };
}

const Storefront = () => {
  const tenant = useTenant();
  const agentName = tenant?.name;
  const { agentDomain } = useParams();
  const { addToCart } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(
          `${import.meta.env.VITE_PUBLIC_API_URL}/marketplace/products?page=${page}&limit=${limit}`
        );

        if (!res.ok) throw new Error(`Failed to fetch products: ${res.status}`);

        const data = await res.json();
        setProducts((prev) => [...prev, ...data.products]);
        setTotal(data.total);
      } catch (err: any) {
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page]);

  const handleLoadMore = () => {
    if (products.length < total) setPage((prev) => prev + 1);
  };

  const handleAddToCart = (product: Product) => {
    const imageUrl =
      product.images?.[0]?.url
        ? `${import.meta.env.VITE_PUBLIC_API_URL}${product.images[0].url}`
        : "https://via.placeholder.com/400x300?text=No+Image";

    addToCart({
      id: product.id,
      name: product.name,
      price: product.agent_price || product.supplier_price,
      image: imageUrl,
      supplier: product.supplier?.company_name || "Unknown Supplier",
    });
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Storefront Header */}
      <div className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {agentName || "Marketplace"}
            </h1>
            <p className="text-xl text-primary-foreground/90 mb-6">
              Your trusted marketplace for quality Ethiopian products
            </p>

            <div className="flex gap-4 justify-center items-center mb-8">
              <Button
                size="lg"
                variant="outline"
                className="bg-background text-foreground hover:bg-background/90"
                asChild
              >
                <Link to={`/${agentDomain}/register-customer`}>
                  Sign Up to Shop
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-background text-foreground hover:bg-background/90"
                asChild
              >
                <Link to={`/${agentDomain}/register-supplier`}>
                  Become a Supplier
                </Link>
              </Button>
              <CartSheet />
            </div>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products, suppliers, categories..."
                className="pl-12 h-14 text-base bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-foreground">Featured Products</h2>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Loading / Error / Products Grid */}
        {loading && products.length === 0 ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center text-destructive py-10">{error}</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            No products found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product, index) => {
              const imageUrl =
                product.images?.[0]?.url
                  ? `${import.meta.env.VITE_PUBLIC_API_URL}${product.images[0].url}`
                  : "https://via.placeholder.com/400x300?text=No+Image";

              return (
                <Card
                  key={product.id}
                  className="overflow-hidden hover:shadow-lg transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative h-48 overflow-hidden bg-muted">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                    {product.stock <= 0 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Badge variant="destructive" className="text-lg">
                          Out of Stock
                        </Badge>
                      </div>
                    )}
                  </div>

                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant="secondary">
                        {product.supplier?.company_name || "Supplier"}
                      </Badge>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-ethiopian-yellow" />
                        <span className="text-sm font-medium">4.8</span>
                      </div>
                    </div>
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {product.description || "No description"}
                    </CardDescription>
                  </CardHeader>

                  <CardFooter className="flex items-center justify-between pt-0">
                    <p className="text-2xl font-bold text-primary">
                      ETB {product.agent_price || product.supplier_price}
                    </p>
                    <Button
                      variant={product.stock > 0 ? "default" : "secondary"}
                      size="sm"
                      disabled={product.stock <= 0}
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {product.stock > 0 ? "Add to Cart" : "Unavailable"}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {/* Load More */}
        {products.length < total && !loading && (
          <div className="text-center mt-12">
            <Button variant="outline" size="lg" onClick={handleLoadMore}>
              Load More Products
            </Button>
          </div>
        )}

        {loading && products.length > 0 && (
          <div className="flex justify-center mt-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        )}
      </div>
    </div>
  );
};

export default Storefront;