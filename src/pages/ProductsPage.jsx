import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  Package,
  Truck,
  FileText,
  FilePenLine,
  Trash2,
  ShoppingBag,
  Tag,
  SlidersHorizontal,
  Info,
  Palette,
  Save
} from "lucide-react";
import { adminApi as api } from "../services/api";
import { ImageUploadField } from "../components/common/ImageUploadField";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Local image assets for 100% reliable rendering without network flickering
import cottonMatImg from "../assets/mysuru_organic_cotton_mat.jpg";
import proGripMatImg from "../assets/progrip_rubber_yoga_mat.jpg";
import corkPropsImg from "../assets/cork_yoga_blocks_strap_set.jpg";

export const resolveProductImage = (imagePath, slug) => {
  if (slug === "cotton-mat" || imagePath?.includes("cotton")) return cottonMatImg;
  if (slug === "progrip-mat" || imagePath?.includes("progrip") || imagePath?.includes("rubber")) return proGripMatImg;
  if (slug === "cork-props-kit" || imagePath?.includes("cork")) return corkPropsImg;
  return imagePath || cottonMatImg;
};

export const ProductsPage = () => {
  const queryClient = useQueryClient();
  const outletCtx = useOutletContext();
  const showToast = outletCtx?.showToast || console.log;

  const [activeTab, setActiveTab] = useState("products"); // "products" | "orders"
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [managingOrder, setManagingOrder] = useState(null);
  const [formActiveTab, setFormActiveTab] = useState("descriptions"); // "descriptions" | "general" | "specs"

  // Product Form State
  const initialForm = {
    slug: "",
    title: "",
    titleKn: "",
    subtitle: "",
    subtitleKn: "",
    category: "mats",
    price: 1499,
    originalPrice: 1999,
    inStock: true,
    stockQuantity: 40,
    badge: "Studio Original",
    badgeKn: "ಶಾಲಾ ವಿಶೇಷ",
    badgeColor: "bg-[#1C3325]",
    tag: "Studio Equipment",
    image: "/src/assets/mysuru_organic_cotton_mat.jpg",
    description: "",
    descriptionKn: "",
    highlightsText: "",
    specs: [
      { label: "Dimensions", value: "72″ × 26″ (183cm × 66cm)" },
      { label: "Thickness", value: "5mm Grounding Cushion" },
      { label: "Weight", value: "1.3 kg" },
      { label: "Material", value: "Organic Cotton + Natural Tree Rubber" }
    ],
    colors: []
  };
  const [formData, setFormData] = useState(initialForm);

  // Order update state
  const [orderStatusForm, setOrderStatusForm] = useState({
    orderStatus: "confirmed",
    trackingNumber: "",
    courierPartner: "India Post Speed Post / Bluedart"
  });

  // Query: Products
  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["admin-products"],
    queryFn: api.getProducts
  });

  // Query: Orders
  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["admin-product-orders"],
    queryFn: () => api.getProductOrders()
  });

  // Mutation: Create Product
  const createProductMutation = useMutation({
    mutationFn: api.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-products"]);
      setIsAddingProduct(false);
      setFormData(initialForm);
      showToast?.("Product added successfully to Sanctuary Store!");
    }
  });

  // Mutation: Update Product
  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }) => api.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-products"]);
      setEditingProduct(null);
      setFormData(initialForm);
      showToast?.("Product details & description updated successfully!");
    }
  });

  // Mutation: Delete Product
  const deleteProductMutation = useMutation({
    mutationFn: api.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-products"]);
      showToast?.("Product deleted from store.");
    }
  });

  // Mutation: Update Order Status
  const updateOrderMutation = useMutation({
    mutationFn: ({ id, data }) => api.updateProductOrderStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-product-orders"]);
      setManagingOrder(null);
      showToast?.("Order status & tracking updated!");
    }
  });

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      (p.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.titleKn || "").includes(searchQuery) ||
      (p.slug || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Open Edit Form
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormActiveTab("descriptions"); // Start on descriptions tab directly as requested!
    setFormData({
      slug: product.slug || "",
      title: product.title || "",
      titleKn: product.titleKn || "",
      subtitle: product.subtitle || "",
      subtitleKn: product.subtitleKn || "",
      category: product.category || "mats",
      price: product.price ?? 1499,
      originalPrice: product.originalPrice ?? 1999,
      inStock: product.inStock !== false,
      stockQuantity: product.stockQuantity ?? 30,
      badge: product.badge || "",
      badgeKn: product.badgeKn || "",
      badgeColor: product.badgeColor || "bg-[#1C3325]",
      tag: product.tag || "Studio Equipment",
      image: product.image || "/src/assets/mysuru_organic_cotton_mat.jpg",
      description: product.description || "",
      descriptionKn: product.descriptionKn || "",
      highlightsText: Array.isArray(product.highlights) ? product.highlights.join("\n") : "",
      specs: Array.isArray(product.specs) && product.specs.length > 0
        ? product.specs.map(s => ({ label: s.label, value: s.value }))
        : [
            { label: "Dimensions", value: "72″ × 26″ (183cm × 66cm)" },
            { label: "Thickness", value: "5mm Grounding Cushion" },
            { label: "Weight", value: "1.3 kg" },
            { label: "Material", value: "Natural Tree Rubber" }
          ],
      colors: Array.isArray(product.colors)
        ? product.colors.map((c) => ({
            name: c.name || "",
            hex: c.hex || "#1C3325",
            image: c.image || "",
            inStock: c.inStock !== false
          }))
        : []
    });
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormActiveTab("general");
    setFormData(initialForm);
    setIsAddingProduct(true);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();

    // Prepare payload
    const highlights = formData.highlightsText
      ? formData.highlightsText.split("\n").map(s => s.trim()).filter(Boolean)
      : [];

    const specs = (formData.specs || []).filter(
      s => (s.label && s.label.trim()) && (s.value && s.value.trim())
    );

    const colors = (formData.colors || [])
      .filter((c) => c.name && c.name.trim())
      .map((c) => ({
        name: c.name.trim(),
        hex: (c.hex || "#1C3325").trim(),
        image: (c.image || "").trim(),
        inStock: c.inStock !== false
      }));

    const payload = {
      slug: formData.slug.trim().toLowerCase().replace(/\s+/g, "-"),
      title: formData.title.trim(),
      titleKn: formData.titleKn.trim(),
      subtitle: formData.subtitle.trim(),
      subtitleKn: formData.subtitleKn.trim(),
      category: formData.category,
      price: Number(formData.price),
      originalPrice: Number(formData.originalPrice),
      inStock: Boolean(formData.inStock),
      stockQuantity: Number(formData.stockQuantity),
      badge: formData.badge.trim(),
      badgeKn: formData.badgeKn.trim(),
      badgeColor: formData.badgeColor,
      tag: formData.tag.trim(),
      image: formData.image.trim(),
      description: formData.description.trim(),
      descriptionKn: formData.descriptionKn.trim(),
      highlights,
      specs,
      colors
    };

    if (editingProduct) {
      updateProductMutation.mutate({
        id: editingProduct._id || editingProduct.id,
        data: payload
      });
    } else {
      createProductMutation.mutate(payload);
    }
  };

  const handleAddSpecRow = () => {
    setFormData(prev => ({
      ...prev,
      specs: [...(prev.specs || []), { label: "", value: "" }]
    }));
  };

  const handleAddColorRow = (preset = null) => {
    setFormData((prev) => ({
      ...prev,
      colors: [
        ...(prev.colors || []),
        preset
          ? { name: preset.name, hex: preset.hex, image: "", inStock: true }
          : { name: "", hex: "#1C3325", image: "", inStock: true }
      ]
    }));
  };

  const handleColorChange = (idx, field, val) => {
    setFormData((prev) => {
      const updated = [...(prev.colors || [])];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, colors: updated };
    });
  };

  const handleRemoveColorRow = (idx) => {
    setFormData((prev) => ({
      ...prev,
      colors: (prev.colors || []).filter((_, i) => i !== idx)
    }));
  };

  const handleRemoveSpecRow = (idx) => {
    setFormData(prev => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== idx)
    }));
  };

  const handleSpecChange = (idx, field, value) => {
    setFormData(prev => {
      const nextSpecs = [...prev.specs];
      nextSpecs[idx] = { ...nextSpecs[idx], [field]: value };
      return { ...prev, specs: nextSpecs };
    });
  };

  const handleOpenManageOrder = (order) => {
    setManagingOrder(order);
    setOrderStatusForm({
      orderStatus: order.orderStatus || "confirmed",
      trackingNumber: order.trackingNumber || "",
      courierPartner: order.courierPartner || "India Post Speed Post / Bluedart"
    });
  };

  const handleSaveOrderStatus = (e) => {
    e.preventDefault();
    if (!managingOrder) return;
    updateOrderMutation.mutate({
      id: managingOrder._id || managingOrder.id,
      data: orderStatusForm
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-2xl font-extrabold text-[#1C3325] tracking-tight">
            Sanctuary Store & Equipment
          </h2>
          <p className="text-[13px] text-[#5C665F]">
            Manage studio yoga mats, props, pricing, inventory stock, and fulfill online customer orders.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            size="lg"
            onClick={() => {
              setEditingProduct(null);
              setFormData(initialForm);
              setIsAddingProduct(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add New Product</span>
          </Button>
        </div>
      </div>

      {/* Main Tabs: Catalog vs Orders (Radix Tabs) */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="products">
            <Package className="h-4 w-4" />
            <span>Store Products</span>
            <Badge variant="secondary" className="ml-1 font-mono text-[10px]">
              {products.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="orders">
            <Truck className="h-4 w-4" />
            <span>Customer Orders</span>
            <Badge variant="warning" className="ml-1 font-mono text-[10px]">
              {orders.length}
            </Badge>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* TAB 1: PRODUCTS CATALOG */}
      {activeTab === "products" && (
        <div className="space-y-4">
          {/* Filter / Search Bar */}
          <Card className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5">
            <div className="w-full sm:w-72">
              <Input
                type="text"
                placeholder="Search products by title, Kannada, slug..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-52">
              <Label className="shrink-0 text-muted-foreground">Category:</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="mats">Yoga Mats</SelectItem>
                  <SelectItem value="props">Alignment Props</SelectItem>
                  <SelectItem value="wellness">Wellness</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((p) => {
              const savings = (p.originalPrice || 0) - (p.price || 0);
              const discount = p.originalPrice > 0 ? Math.round((savings / p.originalPrice) * 100) : 0;

              return (
                <Card
                  key={p._id || p.slug}
                  className="hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-4 space-y-3">
                    {/* Image Preview & Badges */}
                    <div className="relative h-44 w-full rounded-xl overflow-hidden bg-neutral-100">
                      <img
                        src={resolveProductImage(p.image, p.slug)}
                        alt={p.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = cottonMatImg;
                        }}
                      />
                      <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground border-transparent text-[10px]">
                        {p.badge || "Sanctuary Item"}
                      </Badge>
                      <Badge
                        variant={p.inStock ? "success" : "destructive"}
                        className="absolute top-2 right-2 text-[10.5px]"
                      >
                        {p.inStock ? "● In Stock" : "● Sold Out"}
                      </Badge>
                    </div>

                    {/* Titles & Category */}
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C26D38]">
                          {p.category === "mats" ? "Yoga Mat" : p.category === "props" ? "Alignment Prop" : p.category || "Equipment"}
                        </span>
                        <span className="text-[10.5px] font-mono text-[#5C665F]">
                          slug: /{p.slug}
                        </span>
                      </div>
                      <h4 className="font-sans font-bold text-base text-[#1C3325] leading-snug line-clamp-1 mt-0.5">
                        {p.title}
                      </h4>
                      <p className="text-[12px] text-[#5C665F] line-clamp-1 mt-0.5 font-medium">
                        {p.titleKn}
                      </p>
                    </div>

                    {/* Description Snippet (Visible at a glance for Admin) */}
                    <div className="p-2.5 rounded-xl bg-[#F6F4ED] border border-[#E2DDD2]/60 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#1C3325] flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          Description
                        </span>
                        {p.highlights && p.highlights.length > 0 && (
                          <span className="text-[10px] font-semibold text-[#0E6848] bg-[#E3F5EE] px-1.5 py-0.2 rounded">
                            {p.highlights.length} Highlights
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-[#5C665F] line-clamp-2 leading-relaxed">
                        {p.description || "No description set yet. Click Edit to add details."}
                      </p>
                      {p.descriptionKn && (
                        <p className="text-[11px] text-[#5C665F]/80 line-clamp-1 italic">
                          ಕನ್ನಡ: {p.descriptionKn}
                        </p>
                      )}
                    </div>

                    {/* Pricing Block */}
                    <div className="flex items-baseline justify-between pt-1 border-t border-neutral-100">
                      <div className="flex items-baseline gap-2">
                        <span className="font-sans font-extrabold text-xl text-[#1C3325] tabular-nums">
                          ₹{p.price}
                        </span>
                        {p.originalPrice > p.price && (
                          <span className="text-[12px] text-[#5C665F] line-through tabular-nums">
                            ₹{p.originalPrice}
                          </span>
                        )}
                        {discount > 0 && (
                          <span className="text-[10.5px] font-bold text-[#945B09]">
                            ({discount}% OFF)
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-[#5C665F]">
                        Stock: {p.stockQuantity ?? 30}
                      </span>
                    </div>

                    {/* Available Color Swatches Preview */}
                    {Array.isArray(p.colors) && p.colors.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-0.5">
                          Colors:
                        </span>
                        {p.colors.map((c, idx) => (
                          <span
                            key={idx}
                            title={`${c.name}${c.inStock === false ? " (Out of Stock)" : ""}`}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-border bg-secondary/50 text-[10.5px] font-medium text-primary ${
                              c.inStock === false ? "opacity-50 line-through" : ""
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: c.hex || "#1C3325" }}
                            />
                            <span>{c.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions Footer */}
                  <div className="p-3 bg-secondary/70 border-t border-border flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleOpenEdit(p)}
                      className="flex-1 text-[12px]"
                    >
                      <FilePenLine className="h-4 w-4" />
                      <span>Edit Details &amp; Description</span>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${p.title}?`)) {
                          deleteProductMutation.mutate(p._id || p.id);
                        }
                      }}
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      title="Delete Product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: STORE CUSTOMER ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2DDD2] shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2DDD2] flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-base text-[#1C3325]">
                  Customer Equipment Orders ({orders.length})
                </h3>
                <p className="text-[12px] text-[#5C665F]">
                  Orders placed online from the sanctuary store. Update courier dispatch and tracking info.
                </p>
              </div>
            </div>

            {loadingOrders ? (
              <div className="p-8 text-center text-[#5C665F]">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <ShoppingBag className="h-10 w-10 text-[#5C665F]/40 mx-auto" />
                <p className="text-[14px] font-bold text-[#1C3325]">No product orders yet</p>
                <p className="text-[12px] text-[#5C665F]">When customers purchase mats or props, their orders will appear here.</p>
              </div>
            ) : (
              <Table className="border-0 rounded-none shadow-none">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID &amp; Date</TableHead>
                    <TableHead>Customer &amp; WhatsApp</TableHead>
                    <TableHead>Item &amp; Qty</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Delivery Address</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((ord) => {
                    const statusVariant =
                      ord.orderStatus === "delivered"
                        ? "success"
                        : ord.orderStatus === "dispatched"
                          ? "info"
                          : ord.orderStatus === "cancelled"
                            ? "destructive"
                            : "warning";

                    return (
                      <TableRow key={ord._id || ord.orderId}>
                        <TableCell>
                          <span className="font-mono font-bold text-primary block">
                            {ord.orderId}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="font-bold text-primary block">
                            {ord.customerName}
                          </span>
                          <a
                            href={`https://wa.me/91${ord.phone}?text=Namaskara%20${encodeURIComponent(ord.customerName)},%20regarding%20your%20SHASH%20Studios%20order%20${ord.orderId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[12px] text-[#0E6848] font-semibold hover:underline inline-flex items-center gap-1"
                          >
                            <span>📱 {ord.phone}</span>
                          </a>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-primary block line-clamp-1 max-w-[200px]">
                            {ord.productTitle}
                          </span>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="text-[11px] text-muted-foreground">
                              Qty: {ord.quantity || 1}
                            </span>
                            {ord.selectedColor?.name && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary border border-border text-[10.5px] font-semibold text-primary">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                                  style={{ backgroundColor: ord.selectedColor.hex || "#1C3325" }}
                                />
                                <span>{ord.selectedColor.name}</span>
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-sans font-bold text-primary tabular-nums">
                          ₹{ord.totalAmount}
                        </TableCell>
                        <TableCell className="max-w-[260px]">
                          {ord.shippingAddress?.street ? (
                            <div className="space-y-0.5 text-[12px] leading-snug">
                              <p className="font-medium text-foreground">
                                {ord.shippingAddress.street}
                              </p>
                              <p className="text-muted-foreground">
                                {[
                                  ord.shippingAddress.city,
                                  ord.shippingAddress.state
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                                {ord.shippingAddress.pincode
                                  ? ` - ${ord.shippingAddress.pincode}`
                                  : ""}
                              </p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-[12px]">
                              {ord.shippingAddress?.city || "—"}
                              {ord.shippingAddress?.pincode
                                ? ` (${ord.shippingAddress.pincode})`
                                : ""}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusVariant} className="uppercase">
                            {ord.orderStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenManageOrder(ord)}
                          >
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      )}

      {/* MODAL: COMPREHENSIVE ADD / EDIT PRODUCT (Radix Dialog) */}
      <Dialog
        open={Boolean(isAddingProduct || editingProduct)}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddingProduct(false);
            setEditingProduct(null);
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[94vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? `Edit Product: ${editingProduct.title}` : "Add New Studio Product"}
            </DialogTitle>
            <DialogDescription>
              Configure product details, English &amp; Kannada descriptions, pricing, and specs.
            </DialogDescription>
          </DialogHeader>

          {/* Modal Subtabs (Radix Tabs) */}
          <div className="px-6 py-2.5 border-b border-border bg-[#FAF8F5]">
            <Tabs value={formActiveTab} onValueChange={setFormActiveTab}>
              <TabsList className="bg-transparent border-0 p-0 gap-1.5 flex-wrap">
                <TabsTrigger value="descriptions" className="text-[12.5px] gap-1.5 px-3.5 py-1.5">
                  <FileText className="h-4 w-4" />
                  <span>Descriptions &amp; Story</span>
                </TabsTrigger>
                <TabsTrigger value="general" className="text-[12.5px] gap-1.5 px-3.5 py-1.5">
                  <Tag className="h-4 w-4" />
                  <span>Titles, Pricing &amp; Stock</span>
                </TabsTrigger>
                <TabsTrigger value="specs" className="text-[12.5px] gap-1.5 px-3.5 py-1.5">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Colors, Image &amp; Specs</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-5">
              
              {/* SUBTAB 1: DESCRIPTIONS & STORY */}
              {formActiveTab === "descriptions" && (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-[#E3F5EE] border border-[#0E6848]/20 flex items-start gap-2.5">
                    <Info className="h-5 w-5 text-[#0E6848] shrink-0 mt-0.5" />
                    <p className="text-[12px] text-[#0E6848] leading-relaxed">
                      <strong>Where this appears:</strong> This detailed description is displayed to customers in the product popup modal, explaining craftsmanship, materials, Ashtanga benefits, and handloom origins.
                    </p>
                  </div>

                  {/* English Description */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <Label className="text-primary">
                        Detailed Product Description (English) *
                      </Label>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {formData.description.length} characters
                      </span>
                    </div>
                    <Textarea
                      rows={5}
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="leading-relaxed"
                      placeholder="e.g. Crafted with pure organic Indian cotton and resilient natural jute yarn, featuring an unbleached tree-rubber ribbed backing to ensure slip-free grounding. Designed specifically for Ashtanga Vinyasa sweat absorption..."
                    />
                  </div>

                  {/* Kannada Description */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <Label className="text-primary">
                        ವಿವರಣೆ - Product Description (ಕನ್ನಡ Kannada) *
                      </Label>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {formData.descriptionKn.length} characters
                      </span>
                    </div>
                    <Textarea
                      rows={4}
                      required
                      value={formData.descriptionKn}
                      onChange={(e) => setFormData({ ...formData, descriptionKn: e.target.value })}
                      className="leading-relaxed"
                      placeholder="e.g. ಅಷ್ಟಾಂಗ ವಿನ್ಯಾಸ ಹಾಗೂ ಧ್ಯಾಸಕ್ಕೆ ಹೇಳಿಮಾಡಿಸಿದ ನೈಸರ್ಗಿಕ ಹತ್ತಿ ಮತ್ತು ಸೆಣಬಿನ ಚಾಪೆ. ಬೆವರು ಹೀರಿಕೊಂಡು ಜಾರದಂತೆ ಹಿಡಿತ ನೀಡುವ ನೈಸರ್ಗಿಕ ರಬ್ಬರ್ ಬೆಂಬಲ ಹೊಂದಿದೆ..."
                    />
                  </div>

                  {/* Subtitle & Tagline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <Label>Subtitle / Catchphrase (English)</Label>
                      <Input
                        type="text"
                        value={formData.subtitle}
                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                        placeholder="e.g. 100% Biodegradable • Handwoven by Traditional Mysuru Weavers"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>ಉಪಶೀರ್ಷಿಕೆ (ಕನ್ನಡ Kannada Subtitle)</Label>
                      <Input
                        type="text"
                        value={formData.subtitleKn}
                        onChange={(e) => setFormData({ ...formData, subtitleKn: e.target.value })}
                        placeholder="e.g. ೧೦೦% ನೈಸರ್ಗಿಕ ಹತ್ತಿ ಮತ್ತು ಸೆಣಬು • ಪಾರಂಪರಿಕ ಮೈಸೂರು ನೇಯ್ಗೆ"
                      />
                    </div>
                  </div>

                  {/* Key Highlights (Bullet Points) */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <Label className="text-primary">
                        Key Highlights (Bullet Points — One per line)
                      </Label>
                      <span className="text-[11px] text-[#0E6848] font-semibold">
                        {formData.highlightsText ? formData.highlightsText.split("\n").filter(s => s.trim()).length : 0} points
                      </span>
                    </div>
                    <Textarea
                      rows={5}
                      value={formData.highlightsText}
                      onChange={(e) => setFormData({ ...formData, highlightsText: e.target.value })}
                      className="text-[12.5px] font-mono leading-relaxed"
                      placeholder="100% Organic Cotton & Jute Weave with Natural Tree Rubber Grip&#10;Superior Sweat Absorption for Dynamic Mysore Ashtanga Practice&#10;Hypoallergenic, Toxin-Free & Biodegradable&#10;Includes Cotton Carrying Sling"
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Tip: Type each bullet point on its own line. They will render with checkmarks in the product modal.
                    </p>
                  </div>
                </div>
              )}

              {/* SUBTAB 2: GENERAL, PRICING & STOCK */}
              {formActiveTab === "general" && (
                <div className="space-y-4">
                  {/* Titles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Product Title (English) *</Label>
                      <Input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="font-semibold"
                        placeholder="e.g. Mysuru Heritage Handloom Cotton Yoga Mat"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>ಶೀರ್ಷಿಕೆ - Product Title (ಕನ್ನಡ Kannada) *</Label>
                      <Input
                        type="text"
                        required
                        value={formData.titleKn}
                        onChange={(e) => setFormData({ ...formData, titleKn: e.target.value })}
                        className="font-semibold"
                        placeholder="e.g. ಮೈಸೂರು ಸಾವಯವ ಹತ್ತಿ & ಸೆಣಬಿನ ಯೋಗ ಚಾಪೆ"
                      />
                    </div>
                  </div>

                  {/* Slug, Category, Badge */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label>Slug (URL identifier) *</Label>
                      <Input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                        className="font-mono"
                        placeholder="e.g. cotton-mat"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(val) => setFormData({ ...formData, category: val })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mats">Yoga Mats</SelectItem>
                          <SelectItem value="props">Alignment Props</SelectItem>
                          <SelectItem value="wellness">Wellness &amp; Kits</SelectItem>
                          <SelectItem value="accessories">Accessories</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label>Store Badge (English)</Label>
                      <Input
                        type="text"
                        value={formData.badge}
                        onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                        placeholder="e.g. Mysuru Handloom Heritage"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>ಬ್ಯಾಡ್ಜ್ (ಕನ್ನಡ Kannada Badge)</Label>
                      <Input
                        type="text"
                        value={formData.badgeKn}
                        onChange={(e) => setFormData({ ...formData, badgeKn: e.target.value })}
                        placeholder="e.g. ಕೈಮಗ್ಗದ ಪರಂಪರೆ"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Card Tag</Label>
                      <Input
                        type="text"
                        value={formData.tag}
                        onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                        placeholder="e.g. Authentic Sadhana"
                      />
                    </div>
                  </div>

                  {/* Pricing Row */}
                  <div className="p-4 rounded-2xl bg-secondary/70 border border-border space-y-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                      Pricing &amp; Inventory Controls
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <Label>Offer Price (₹) *</Label>
                        <Input
                          type="number"
                          required
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                          className="text-[14px] font-bold text-primary bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label>Original Price / MRP (₹) *</Label>
                        <Input
                          type="number"
                          required
                          min="0"
                          value={formData.originalPrice}
                          onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                          className="text-[14px] bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label>Available Units (Stock)</Label>
                        <Input
                          type="number"
                          min="0"
                          value={formData.stockQuantity}
                          onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                          className="text-[14px] bg-white font-mono"
                        />
                      </div>
                    </div>

                    {formData.originalPrice > formData.price && (
                      <div className="text-[12px] font-bold text-[#0E6848] flex items-center gap-1.5 pt-1">
                        <span>✓ Customer saves ₹{formData.originalPrice - formData.price}</span>
                        <Badge variant="success" className="text-[11px]">
                          ({Math.round(((formData.originalPrice - formData.price) / formData.originalPrice) * 100)}% Discount)
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* In Stock Checkbox */}
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FDFBF7] border border-border">
                    <input
                      type="checkbox"
                      id="inStockCheck"
                      checked={formData.inStock}
                      onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#1C3325] cursor-pointer"
                    />
                    <Label htmlFor="inStockCheck" className="normal-case tracking-normal text-[13px] font-bold text-primary cursor-pointer">
                      Mark as In Stock &amp; Visible for Instant Customer Purchase
                    </Label>
                  </div>
                </div>
              )}

              {/* SUBTAB 3: IMAGE & SPECIFICATIONS */}
              {formActiveTab === "specs" && (
                <div className="space-y-4">
                  {/* Image URL & Cloudflare R2 Upload */}
                  <ImageUploadField
                    label="Product Image (Upload to Cloudflare R2 or paste URL) *"
                    value={formData.image}
                    onChange={(url) => setFormData({ ...formData, image: url })}
                    folder="products"
                    previewSrc={resolveProductImage(formData.image, formData.slug)}
                    required
                  />

                  {/* Color Variants (Flipkart / Myntra / Amazon style swatches) */}
                  <div className="p-4 rounded-2xl bg-secondary/50 border border-border space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                          Color Variants (Swatches shown to customers)
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          Add colors like Forest Moss, Terracotta, Indigo. Optionally add a color-specific image URL.
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleAddColorRow()}
                        className="h-8 text-[11.5px] border border-border"
                      >
                        <Palette className="h-3.5 w-3.5" />
                        <span>Add Color</span>
                      </Button>
                    </div>

                    {/* Quick Preset Color Chips */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10.5px] font-semibold text-muted-foreground">Quick add:</span>
                      {[
                        { name: "Forest Moss", hex: "#1C3325" },
                        { name: "Terracotta Clay", hex: "#C26D38" },
                        { name: "Natural Cotton", hex: "#E8DFD1" },
                        { name: "Midnight Indigo", hex: "#28385E" },
                        { name: "Sage Leaf", hex: "#7C9A82" },
                        { name: "Charcoal Slate", hex: "#33383D" }
                      ].map((preset) => {
                        const alreadyAdded = (formData.colors || []).some(
                          (c) => c.name.toLowerCase() === preset.name.toLowerCase()
                        );
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => handleAddColorRow(preset)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-white text-[11px] font-semibold text-primary hover:bg-secondary transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.hex }}
                            />
                            <span>+ {preset.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Color Rows */}
                    {(formData.colors || []).length === 0 ? (
                      <p className="text-[11.5px] text-muted-foreground italic py-1">
                        No color variants added yet. Click &ldquo;Add Color&rdquo; or a quick preset above to let customers choose colors.
                      </p>
                    ) : (
                      <div className="space-y-2 pt-1">
                        {(formData.colors || []).map((col, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-white border border-border flex flex-wrap sm:flex-nowrap items-center gap-2"
                          >
                            <input
                              type="color"
                              value={col.hex || "#1C3325"}
                              onChange={(e) => handleColorChange(idx, "hex", e.target.value)}
                              className="w-9 h-9 rounded-lg border border-border cursor-pointer p-0.5 bg-white shrink-0"
                              title="Pick swatch color"
                            />
                            <Input
                              type="text"
                              placeholder="Color name (e.g. Forest Moss)"
                              value={col.name}
                              onChange={(e) => handleColorChange(idx, "name", e.target.value)}
                              className="w-36 sm:w-44 h-9 text-[12.5px] font-semibold"
                            />
                            <div className="flex-1 min-w-[200px]">
                              <ImageUploadField
                                label=""
                                compact
                                folder="products"
                                value={col.image || ""}
                                onChange={(url) => handleColorChange(idx, "image", url)}
                                placeholder="Upload or paste color image URL"
                              />
                            </div>
                            <label className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-primary shrink-0 cursor-pointer px-1">
                              <input
                                type="checkbox"
                                checked={col.inStock !== false}
                                onChange={(e) => handleColorChange(idx, "inStock", e.target.checked)}
                                className="h-3.5 w-3.5 accent-[#1C3325] cursor-pointer"
                              />
                              <span>In Stock</span>
                            </label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveColorRow(idx)}
                              className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50 shrink-0"
                              title="Remove color"
                            >
                              ✕
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Specifications List */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                          Product Specifications (Dimensions, Cushion, Weight, etc.)
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          Shown in the specs table inside the product modal.
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleAddSpecRow}
                        className="h-8 text-[11.5px]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Spec Row</span>
                      </Button>
                    </div>

                    <div className="space-y-2 pt-1">
                      {(formData.specs || []).map((sp, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Input
                            type="text"
                            placeholder="Label (e.g. Dimensions)"
                            value={sp.label}
                            onChange={(e) => handleSpecChange(idx, "label", e.target.value)}
                            className="w-1/3 h-9 text-[12.5px] font-semibold"
                          />
                          <Input
                            type="text"
                            placeholder="Value (e.g. 72″ × 26″ / 183cm × 66cm)"
                            value={sp.value}
                            onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
                            className="flex-1 h-9 text-[12.5px]"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveSpecRow(idx)}
                            className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50"
                            title="Remove row"
                          >
                            ✕
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {formActiveTab !== "descriptions" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setFormActiveTab("descriptions")}
                      className="text-[12px]"
                    >
                      ← Back to Descriptions
                    </Button>
                  )}
                  {formActiveTab === "descriptions" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setFormActiveTab("general")}
                      className="text-[12px]"
                    >
                      Next: Titles &amp; Pricing →
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddingProduct(false);
                      setEditingProduct(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createProductMutation.isPending || updateProductMutation.isPending}
                  >
                    <Save className="h-4 w-4" />
                    <span>
                      {createProductMutation.isPending || updateProductMutation.isPending
                        ? "Saving..."
                        : editingProduct
                        ? "Save Changes"
                        : "Create Product"}
                    </span>
                  </Button>
                </div>
              </div>
            </form>
        </DialogContent>
      </Dialog>

      {/* MODAL: MANAGE ORDER STATUS (Radix Dialog) */}
      <Dialog open={Boolean(managingOrder)} onOpenChange={(open) => !open && setManagingOrder(null)}>
        <DialogContent className="max-w-lg">
          {managingOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Order: {managingOrder.orderId}</DialogTitle>
                <DialogDescription>
                  Placed by {managingOrder.customerName} (₹{managingOrder.totalAmount})
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSaveOrderStatus}>
                <div className="p-6 space-y-4">
                  {/* Shipping Address Details */}
                  <div className="p-3.5 rounded-xl bg-secondary/70 text-[12.5px] space-y-1.5">
                    {managingOrder.selectedColor?.name && (
                      <div className="flex items-center gap-2 pb-1.5 border-b border-border/60">
                        <span className="font-bold text-primary">Selected Color:</span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-border text-[11.5px] font-bold text-primary">
                          <span
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: managingOrder.selectedColor.hex || "#1C3325" }}
                          />
                          <span>{managingOrder.selectedColor.name}</span>
                        </span>
                      </div>
                    )}
                    <span className="font-bold text-primary block">Delivery Address:</span>
                    <p className="text-muted-foreground">
                      {managingOrder.shippingAddress?.street}, {managingOrder.shippingAddress?.city},{" "}
                      {managingOrder.shippingAddress?.state} - {managingOrder.shippingAddress?.pincode}
                    </p>
                    <div className="pt-1 flex items-center gap-3">
                      <span>Phone: <strong>{managingOrder.phone}</strong></span>
                      <a
                        href={`https://wa.me/91${managingOrder.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0E6848] font-bold hover:underline"
                      >
                        Open WhatsApp ↗
                      </a>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="uppercase tracking-wider text-[11px] text-muted-foreground">
                      Order Status
                    </Label>
                    <Select
                      value={orderStatusForm.orderStatus}
                      onValueChange={(val) =>
                        setOrderStatusForm({ ...orderStatusForm, orderStatus: val })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Order status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="confirmed">Confirmed (Received)</SelectItem>
                        <SelectItem value="processing">Processing / Packing</SelectItem>
                        <SelectItem value="dispatched">Dispatched (Shipped)</SelectItem>
                        <SelectItem value="delivered">Delivered Successfully</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="uppercase tracking-wider text-[11px] text-muted-foreground">
                      Courier Partner
                    </Label>
                    <Input
                      type="text"
                      value={orderStatusForm.courierPartner}
                      onChange={(e) =>
                        setOrderStatusForm({ ...orderStatusForm, courierPartner: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="uppercase tracking-wider text-[11px] text-muted-foreground">
                      Tracking Number / AWB
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g. BD102938475"
                      value={orderStatusForm.trackingNumber}
                      onChange={(e) =>
                        setOrderStatusForm({ ...orderStatusForm, trackingNumber: e.target.value })
                      }
                      className="font-mono"
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setManagingOrder(null)}>
                    Close
                  </Button>
                  <Button type="submit" disabled={updateOrderMutation.isPending}>
                    {updateOrderMutation.isPending ? "Updating..." : "Update Order"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
