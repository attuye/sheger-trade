// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import { ArrowLeft, Package, Save, X, Upload } from "lucide-react";
// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "sonner";
// import axios from "axios";

// const ProductDetails = () => {
//   const navigate = useNavigate();
//   const { productId } = useParams();
//   const [isEditing, setIsEditing] = useState(false);
//   const [selectedImage, setSelectedImage] = useState<File | null>(null);
//   const [imagePreview, setImagePreview] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   const [product, setProduct] = useState<any>(null);
//   const [editedProduct, setEditedProduct] = useState<any>(null);

//   useEffect(() => {
//     const fetchProduct = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const response = await axios.get(
//           `${import.meta.env.VITE_PUBLIC_API_URL}/products/${productId}`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
        
//         setProduct(response.data);
//         setEditedProduct(response.data);
//       } catch (error) {
//         console.error("Failed to fetch product:", error);
//         toast.error("Failed to load product details");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProduct();
//   }, [productId]);

//   const handleSave = () => {
//     setProduct(editedProduct);
//     setIsEditing(false);
//     toast.success("Product updated successfully!");
//   };

//   const handleCancel = () => {
//     setEditedProduct({ ...product });
//     setIsEditing(false);
//   };

//   const handleTogglePublish = () => {
//     const newPublishedState = !product.published;
//     setProduct({ ...product, published: newPublishedState });
//     setEditedProduct({ ...editedProduct, published: newPublishedState });
//     toast.success(newPublishedState ? "Product published successfully!" : "Product unpublished successfully!");
//   };

//   const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       setSelectedImage(file);
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result as string);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const getStatusBadge = (stock: number) => {
//     if (stock === 0) {
//       return <Badge variant="destructive">Out of Stock</Badge>;
//     } else if (stock < 10) {
//       return <Badge variant="secondary">Low Stock</Badge>;
//     }
//     return <Badge variant="default">In Stock</Badge>;
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
//         <p className="text-muted-foreground">Loading product details...</p>
//       </div>
//     );
//   }

//   if (!product) {
//     return (
//       <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
//         <p className="text-muted-foreground">Product not found</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-subtle">
//       {/* Header */}
//       <div className="bg-gradient-hero text-primary-foreground">
//         <div className="container mx-auto px-4 py-8">
//           <Button
//             variant="ghost"
//             size="sm"
//             onClick={() => navigate("/agent-products")}
//             className="mb-4 text-primary-foreground hover:bg-primary-foreground/10"
//           >
//             <ArrowLeft className="mr-2 w-4 h-4" />
//             Back to Products
//           </Button>
//           <div className="flex items-start justify-between">
//             <div>
//               <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
//               <p className="text-primary-foreground/90">Product Details & Management</p>
//             </div>
//             <div className="flex gap-3">
//               {getStatusBadge(product.stock)}
//               <Badge variant={product.published ? "default" : "secondary"}>
//                 {product.published ? "Published" : "Unpublished"}
//               </Badge>
//               {!isEditing ? (
//                 <>
//                   <Button 
//                     variant={product.published ? "outline" : "accent"}
//                     onClick={handleTogglePublish}
//                   >
//                     {product.published ? "Unpublish" : "Publish"}
//                   </Button>
//                   <Button variant="accent" onClick={() => setIsEditing(true)}>
//                     Edit Product
//                   </Button>
//                 </>
//               ) : (
//                 <>
//                   <Button variant="outline" onClick={handleCancel}>
//                     <X className="mr-2 w-4 h-4" />
//                     Cancel
//                   </Button>
//                   <Button variant="hero" onClick={handleSave}>
//                     <Save className="mr-2 w-4 h-4" />
//                     Save Changes
//                   </Button>
//                 </>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="container mx-auto px-4 py-8">
//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Main Content */}
//           <div className="lg:col-span-2 space-y-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle>Product Information</CardTitle>
//                 <CardDescription>
//                   {isEditing ? "Edit product details below" : "View product details"}
//                 </CardDescription>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="grid md:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <Label htmlFor="name">Product Name</Label>
//                     {isEditing ? (
//                       <Input
//                         id="name"
//                         value={editedProduct.name}
//                         onChange={(e) =>
//                           setEditedProduct({ ...editedProduct, name: e.target.value })
//                         }
//                       />
//                     ) : (
//                       <p className="text-foreground font-medium">{product.name}</p>
//                     )}
//                   </div>
//                   <div className="space-y-2">
//                     <Label htmlFor="supplier">Supplier</Label>
//                     <p className="text-foreground font-medium">{product.supplier?.company_name || "Unknown"}</p>
//                   </div>
//                 </div>

//                 <Separator />

//                 <div className="space-y-2">
//                   <Label htmlFor="description">Description</Label>
//                   {isEditing ? (
//                     <Textarea
//                       id="description"
//                       value={editedProduct.description}
//                       onChange={(e) =>
//                         setEditedProduct({ ...editedProduct, description: e.target.value })
//                       }
//                       rows={4}
//                     />
//                   ) : (
//                     <p className="text-foreground">{product.description}</p>
//                   )}
//                 </div>

//                 <Separator />

//                 <div className="grid md:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <Label htmlFor="supplierPrice">Supplier Price (ETB)</Label>
//                     <p className="text-foreground font-medium">ETB {product.supplier_price}</p>
//                     <p className="text-sm text-muted-foreground">Price from supplier (reference only)</p>
//                   </div>
//                   <div className="space-y-2">
//                     <Label htmlFor="agentPrice">Your Price (ETB)</Label>
//                     {isEditing ? (
//                       <Input
//                         id="agentPrice"
//                         type="number"
//                         value={editedProduct.agent_price || editedProduct.supplier_price}
//                         onChange={(e) =>
//                           setEditedProduct({ ...editedProduct, agent_price: parseFloat(e.target.value) })
//                         }
//                       />
//                     ) : (
//                       <p className="text-foreground font-semibold">
//                         ETB {product.agent_price || product.supplier_price}
//                       </p>
//                     )}
//                     <p className="text-sm text-muted-foreground">Price shown to customers</p>
//                   </div>
//                 </div>

//                 <Separator />

//                 <div className="space-y-2">
//                   <Label htmlFor="stock">Stock Quantity</Label>
//                   {isEditing ? (
//                     <Input
//                       id="stock"
//                       type="number"
//                       value={editedProduct.stock}
//                       onChange={(e) =>
//                         setEditedProduct({ ...editedProduct, stock: parseInt(e.target.value) })
//                       }
//                     />
//                   ) : (
//                     <p className="text-foreground font-semibold">{product.stock}</p>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>

//           </div>

//           {/* Sidebar */}
//           <div className="space-y-6">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Product Image</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="aspect-square rounded-lg bg-muted flex items-center justify-center overflow-hidden">
//                   {imagePreview ? (
//                     <img 
//                       src={imagePreview} 
//                       alt={product.name}
//                       className="w-full h-full object-cover"
//                     />
//                   ) : product.images?.[0]?.url ? (
//                     <img 
//                       src={`${import.meta.env.VITE_PUBLIC_API_URL}${product.images[0].url}`} 
//                       alt={product.name}
//                       className="w-full h-full object-cover"
//                     />
//                   ) : (
//                     <Package className="w-20 h-20 text-muted-foreground" />
//                   )}
//                 </div>
//                 {isEditing && (
//                   <div>
//                     <Label htmlFor="image-upload" className="cursor-pointer">
//                       <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-primary transition-colors">
//                         <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
//                         <p className="text-sm text-muted-foreground">
//                           Click to upload new image
//                         </p>
//                         <p className="text-xs text-muted-foreground mt-1">
//                           {selectedImage ? selectedImage.name : "PNG, JPG up to 10MB"}
//                         </p>
//                       </div>
//                     </Label>
//                     <Input
//                       id="image-upload"
//                       type="file"
//                       accept="image/*"
//                       className="hidden"
//                       onChange={handleImageChange}
//                     />
//                   </div>
//                 )}
//               </CardContent>
//             </Card>

//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Supplier Information</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <p className="font-medium mb-2">{product.supplier?.company_name || "Unknown"}</p>
//                 <Button 
//                   variant="outline" 
//                   className="w-full" 
//                   size="sm"
//                   onClick={() => navigate(`/supplier/${product.supplier?.id}`)}
//                 >
//                   View Supplier
//                 </Button>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Quick Stats</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-3">
//                 <div>
//                   <p className="text-sm text-muted-foreground">Current Stock</p>
//                   <p className="text-2xl font-bold">{product.stock}</p>
//                 </div>
//                 <Separator />
//                 <div>
//                   <p className="text-sm text-muted-foreground">Marketplace Price</p>
//                   <p className="text-2xl font-bold">ETB {product.agent_price || product.supplier_price}</p>
//                 </div>
//                 <Separator />
//                 <div>
//                   <p className="text-sm text-muted-foreground">Supplier Price</p>
//                   <p className="text-xl font-semibold">ETB {product.supplier_price}</p>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProductDetails;
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Package, Save, X, Upload } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";

const ProductDetails = () => {
  const navigate = useNavigate();
  const { productId } = useParams();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [product, setProduct] = useState<any>(null);
  const [editedProduct, setEditedProduct] = useState<any>(null);

  const apiBase = import.meta.env.VITE_PUBLIC_API_URL;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${apiBase}/products/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProduct(response.data);
        setEditedProduct(response.data);
      } catch (error) {
        console.error("Failed to fetch product:", error);
        toast.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // 📝 Save changes (update product by agent)
  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const payload = { agent_update: { agent_price: editedProduct.agent_price, stock: editedProduct.stock } };

      const response = await axios.patch(
        `${apiBase}/products/${productId}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setProduct(editedProduct);
      setIsEditing(false);
      toast.success(response.data.message || "Product updated successfully");
    } catch (error: any) {
      console.error("Update failed:", error);
      toast.error(error.response?.data?.detail || "Failed to update product");
    }
  };

  // 🚀 Publish/unpublish product
  const handleTogglePublish = async () => {
    const newPublishedState = !product.published;

    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `${apiBase}/agent/products/${product.id}/publish?publish=${newPublishedState}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProduct({ ...product, published: newPublishedState });
      setEditedProduct({ ...editedProduct, published: newPublishedState });

      toast.success(response.data.message);
    } catch (error: any) {
      console.error("Publish toggle failed:", error);
      toast.error(error.response?.data?.detail || "Failed to update publish status");
    }
  };

  const handleCancel = () => {
    setEditedProduct({ ...product });
    setIsEditing(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const getStatusBadge = (stock: number) => {
    if (stock === 0) return <Badge variant="destructive">Out of Stock</Badge>;
    if (stock < 10) return <Badge variant="secondary">Low Stock</Badge>;
    return <Badge variant="default">In Stock</Badge>;
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <p className="text-muted-foreground">Loading product details...</p>
      </div>
    );

  if (!product)
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <div className="bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/agent-products")}
            className="mb-4 text-primary-foreground hover:bg-primary-foreground/10"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Products
          </Button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
              <p className="text-primary-foreground/90">Product Details & Management</p>
            </div>

            <div className="flex gap-3">
              {getStatusBadge(product.stock)}
              <Badge variant={product.published ? "default" : "secondary"}>
                {product.published ? "Published" : "Unpublished"}
              </Badge>

              {!isEditing ? (
                <>
                  <Button
                    variant={product.published ? "outline" : "accent"}
                    onClick={handleTogglePublish}
                  >
                    {product.published ? "Unpublish" : "Publish"}
                  </Button>
                  <Button variant="accent" onClick={() => setIsEditing(true)}>
                    Edit Product
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="mr-2 w-4 h-4" />
                    Cancel
                  </Button>
                  <Button variant="hero" onClick={handleSave}>
                    <Save className="mr-2 w-4 h-4" />
                    Save Changes
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
                <CardDescription>
                  {isEditing ? "Edit product details below" : "View product details"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name</Label>
                    {isEditing ? (
                      <Input
                        id="name"
                        value={editedProduct.name}
                        onChange={(e) =>
                          setEditedProduct({ ...editedProduct, name: e.target.value })
                        }
                      />
                    ) : (
                      <p className="text-foreground font-medium">{product.name}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier</Label>
                    <p className="text-foreground font-medium">
                      {product.supplier?.company_name || "Unknown"}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  {isEditing ? (
                    <Textarea
                      id="description"
                      value={editedProduct.description}
                      onChange={(e) =>
                        setEditedProduct({ ...editedProduct, description: e.target.value })
                      }
                      rows={4}
                    />
                  ) : (
                    <p className="text-foreground">{product.description}</p>
                  )}
                </div>

                <Separator />

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supplierPrice">Supplier Price (ETB)</Label>
                    <p className="text-foreground font-medium">ETB {product.supplier_price}</p>
                    <p className="text-sm text-muted-foreground">Price from supplier (reference only)</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="agentPrice">Your Price (ETB)</Label>
                    {isEditing ? (
                      <Input
                        id="agentPrice"
                        type="number"
                        value={editedProduct.agent_price || editedProduct.supplier_price}
                        onChange={(e) =>
                          setEditedProduct({
                            ...editedProduct,
                            agent_price: parseFloat(e.target.value),
                          })
                        }
                      />
                    ) : (
                      <p className="text-foreground font-semibold">
                        ETB {product.agent_price || product.supplier_price}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">Price shown to customers</p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity</Label>
                  {isEditing ? (
                    <Input
                      id="stock"
                      type="number"
                      value={editedProduct.stock}
                      onChange={(e) =>
                        setEditedProduct({
                          ...editedProduct,
                          stock: parseInt(e.target.value),
                        })
                      }
                    />
                  ) : (
                    <p className="text-foreground font-semibold">{product.stock}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Product Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="aspect-square rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                  {imagePreview ? (
                    <img src={imagePreview} alt={product.name} className="w-full h-full object-cover" />
                  ) : product.images?.[0]?.url ? (
                    <img
                      src={`${apiBase}${product.images[0].url}`}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-20 h-20 text-muted-foreground" />
                  )}
                </div>
                {isEditing && (
                  <div>
                    <Label htmlFor="image-upload" className="cursor-pointer">
                      <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-primary transition-colors">
                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Click to upload new image</p>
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
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
