import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Images,
  PlusCircle,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  Camera
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { ImageUploadField } from "../components/common/ImageUploadField";
import { adminApi } from "../services/api";

const EMPTY_FORM = {
  title: "",
  titleKn: "",
  tag: "SHASH Studios",
  tagKn: "",
  placement: "studio",
  imageUrl: "",
  objectPosition: "center 50%",
  order: 0,
  isActive: true
};

const parsePercent = (pos) => {
  const match = String(pos || "center 50%").match(/(\d+)%/);
  if (match) return Math.min(100, Math.max(0, Number(match[1])));
  if (String(pos).includes("top")) return 15;
  if (String(pos).includes("bottom")) return 85;
  return 50;
};

export const GalleryPage = () => {
  const { showToast } = useOutletContext();
  const queryClient = useQueryClient();

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ["adminGalleryPhotos"],
    queryFn: adminApi.getGalleryPhotos
  });

  const [placementFilter, setPlacementFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const createMutation = useMutation({
    mutationFn: adminApi.createGalleryPhoto,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminGalleryPhotos"] });
      setModalOpen(false);
      showToast?.("Photo added to live gallery!");
    },
    onError: (err) => showToast?.(`Error: ${err.message}`)
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateGalleryPhoto(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminGalleryPhotos"] });
      setModalOpen(false);
      showToast?.("Gallery photo updated!");
    },
    onError: (err) => showToast?.(`Error: ${err.message}`)
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteGalleryPhoto,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminGalleryPhotos"] });
      showToast?.("Photo removed from gallery.");
    },
    onError: (err) => showToast?.(`Error: ${err.message}`)
  });

  const openAddModal = (defaultPlacement = "studio") => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      placement: defaultPlacement,
      order: photos.filter((p) => p.placement === defaultPlacement).length + 1
    });
    setModalOpen(true);
  };

  const openEditModal = (photo) => {
    setEditingId(photo._id);
    setForm({
      title: photo.title || "",
      titleKn: photo.titleKn || "",
      tag: photo.tag || "SHASH Studios",
      tagKn: photo.tagKn || "",
      placement: photo.placement || "studio",
      imageUrl: photo.imageUrl || "",
      objectPosition: photo.objectPosition || "center 50%",
      order: photo.order ?? 0,
      isActive: photo.isActive !== false
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.imageUrl.trim()) {
      showToast?.("Please provide a title and upload a photo.");
      return;
    }
    const payload = {
      ...form,
      order: Number(form.order) || 0
    };
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleToggleActive = (photo) => {
    updateMutation.mutate({
      id: photo._id,
      data: { isActive: !photo.isActive }
    });
  };

  const handleDelete = (photo) => {
    if (!window.confirm(`Delete "${photo.title}" from the gallery?`)) return;
    deleteMutation.mutate(photo._id);
  };

  const heroPhotos = photos.filter((p) => p.placement === "hero");
  const studioPhotos = photos.filter((p) => p.placement === "studio");
  const displayedPhotos =
    placementFilter === "all"
      ? photos
      : photos.filter((p) => p.placement === placementFilter);

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const currentPercent = parsePercent(form.objectPosition);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading gallery photos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-primary">
            Gallery &amp; Studio Photos
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Upload photos to Cloudflare R2 for the homepage <strong>Hero Slideshow</strong> and <strong>Studio Photo Gallery</strong> with live storefront preview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => openAddModal("hero")}
          >
            <Sparkles className="h-4 w-4 text-accent" />
            <span>+ Hero Slide</span>
          </Button>
          <Button
            type="button"
            onClick={() => openAddModal("studio")}
          >
            <PlusCircle className="h-4 w-4" />
            <span>+ Studio Photo</span>
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { key: "all", label: `All Photos (${photos.length})` },
          { key: "hero", label: `Hero Slideshow (${heroPhotos.length})` },
          { key: "studio", label: `Studio Gallery (${studioPhotos.length})` }
        ].map((tab) => (
          <Button
            key={tab.key}
            type="button"
            variant={placementFilter === tab.key ? "default" : "outline"}
            size="sm"
            onClick={() => setPlacementFilter(tab.key)}
            className="rounded-full"
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Storefront-Matched Live Preview Grid */}
      {displayedPhotos.length === 0 ? (
        <Card className="p-12 text-center space-y-3 border-dashed">
          <Images className="h-10 w-10 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-bold text-primary">No Photos Uploaded Yet</h3>
          <p className="text-[13px] text-muted-foreground max-w-md mx-auto">
            Upload your studio, Mysore shala, or transformation photos to Cloudflare R2. They will appear live on the student website immediately.
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => openAddModal("hero")}>
              + Add Hero Slide
            </Button>
            <Button type="button" onClick={() => openAddModal("studio")}>
              + Add Studio Photo
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedPhotos.map((photo) => {
            const isHero = photo.placement === "hero";
            return (
              <Card
                key={photo._id}
                className={`flex flex-col justify-between p-4 bg-[#FDFBF7] border rounded-3xl transition-all hover:shadow-md ${
                  photo.isActive ? "border-[#2D4A37]/15" : "border-dashed border-neutral-300 opacity-70"
                }`}
              >
                <div className="space-y-3">
                  {/* Live Storefront Aspect Ratio Preview */}
                  <div
                    className={`relative w-full rounded-2xl overflow-hidden bg-neutral-100 shadow-inner ${
                      isHero ? "h-72" : "h-56"
                    }`}
                  >
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      style={{ objectPosition: photo.objectPosition || "center 50%" }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C3325]/80 via-transparent to-transparent pointer-events-none" />

                    {/* Top badges */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <Badge variant={isHero ? "default" : "secondary"} className="shadow-xs text-[10.5px]">
                        {isHero ? "Hero Slide" : "Studio Gallery"} · #{photo.order}
                      </Badge>
                      <Badge variant={photo.isActive ? "success" : "warning"} className="shadow-xs text-[10px]">
                        {photo.isActive ? "Live" : "Hidden"}
                      </Badge>
                    </div>

                    {/* Bottom storefront caption preview */}
                    <div className="absolute bottom-3 inset-x-3 text-white">
                      {photo.tag && (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider mb-1">
                          {photo.tag}
                        </span>
                      )}
                      <p className="font-bold text-[14px] leading-snug line-clamp-1">
                        {photo.title}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-3 pt-3 border-t border-[#2D4A37]/10 flex items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleActive(photo)}
                    className="rounded-full text-[12px] gap-1.5"
                  >
                    {photo.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{photo.isActive ? "Hide" : "Show"}</span>
                  </Button>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => openEditModal(photo)}
                      title="Edit photo & framing"
                      className="rounded-full h-8 w-8"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => handleDelete(photo)}
                      title="Delete photo"
                      className="rounded-full h-8 w-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT MODAL WITH LIVE STOREFRONT PREVIEW */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl">
          <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[85vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-[#C26D38]" />
                {editingId ? "Edit Gallery Photo" : "Add Gallery / Hero Photo"}
              </DialogTitle>
              <DialogDescription>
                Upload an image to Cloudflare R2 and adjust its focal framing with the live storefront preview.
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form Fields */}
              <div className="lg:col-span-7 space-y-4">
                <ImageUploadField
                  label="Upload Photo (Cloudflare R2) *"
                  value={form.imageUrl}
                  onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
                  folder="gallery"
                  placeholder="Upload a studio, yoga, or transformation photo"
                />

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Placement *</Label>
                    <Select
                      value={form.placement}
                      onValueChange={(val) => setForm((prev) => ({ ...prev, placement: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="studio">Studio Gallery Section</SelectItem>
                        <SelectItem value="hero">Hero Slideshow Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Display Order</Label>
                    <Input
                      type="number"
                      value={form.order}
                      onChange={(e) => setForm((prev) => ({ ...prev, order: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Caption / Title (English) *</Label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Morning Ashtanga Flow · Mysuru Shala"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Caption / Title (Kannada - optional)</Label>
                  <Input
                    value={form.titleKn}
                    onChange={(e) => setForm((prev) => ({ ...prev, titleKn: e.target.value }))}
                    placeholder="e.g. ಮೈಸೂರು ಶಾಲಾ ಯೋಗ ಅಭ್ಯಾಸ"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Tag Badge</Label>
                    <Input
                      value={form.tag}
                      onChange={(e) => setForm((prev) => ({ ...prev, tag: e.target.value }))}
                      placeholder="e.g. Mysuru Shala / Transformation"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tag Badge (Kannada - optional)</Label>
                    <Input
                      value={form.tagKn}
                      onChange={(e) => setForm((prev) => ({ ...prev, tagKn: e.target.value }))}
                      placeholder="e.g. ಮೈಸೂರು ಶಾಲಾ"
                    />
                  </div>
                </div>

                {/* Framing Slider */}
                <div className="space-y-2 rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] p-3">
                  <div className="flex items-center justify-between text-[12px]">
                    <Label className="font-semibold text-[#1C3325]">Photo Framing (Vertical Crop)</Label>
                    <span className="font-mono text-muted-foreground">center {currentPercent}%</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-muted-foreground">Top</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={currentPercent}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, objectPosition: `center ${e.target.value}%` }))
                      }
                      className="w-full accent-[#1C3325] cursor-pointer"
                    />
                    <span className="text-[11px] text-muted-foreground">Bottom</span>
                  </div>
                </div>
              </div>

              {/* Right Live Storefront Preview */}
              <div className="lg:col-span-5 space-y-2">
                <Label className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">
                  Live Storefront Preview ({form.placement === "hero" ? "Hero Card" : "Gallery Card"})
                </Label>
                <div
                  className={`relative w-full rounded-[1.75rem] overflow-hidden bg-[#EDE8DE] shadow-xl border border-[#2D4A37]/15 ${
                    form.placement === "hero" ? "h-[380px]" : "h-[260px]"
                  }`}
                >
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt={form.title || "Live preview"}
                      className="h-full w-full object-cover transition-all duration-150"
                      style={{ objectPosition: form.objectPosition || "center 50%" }}
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground p-6 text-center text-[13px]">
                      <Images className="h-8 w-8 mb-2 opacity-50" />
                      <span>Upload a photo on the left to see the exact storefront preview here.</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C3325]/85 via-[#1C3325]/20 to-transparent pointer-events-none" />

                  {form.tag && (
                    <div className="absolute top-3.5 left-3.5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10.5px] font-bold uppercase tracking-wide text-[#1C3325] shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C26D38]" />
                        {form.tag}
                      </span>
                    </div>
                  )}

                  {form.placement !== "hero" && (
                    <div className="absolute bottom-4 inset-x-4 text-white">
                      <p className="font-bold text-[15px] leading-snug">
                        {form.title || "Your caption appears here"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : editingId ? (
                  "Save Changes"
                ) : (
                  "Publish Photo"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
