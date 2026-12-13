import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { PlusCircle, Sparkles, Users, Pencil, Trash2, Share2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ImageUploadField } from "../components/common/ImageUploadField";
import {
  SubscriptionConfigFields,
  DEFAULT_SUBSCRIPTION_CONFIG
} from "../components/common/SubscriptionConfigFields";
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

const EMPTY_FORM = {
  title: "",
  titleKn: "",
  badge: "SPECIAL BATCH · LIMITED SEATS",
  eventDateLabel: "",
  startDate: "",
  endDate: "",
  duration: "21 Days · 60 Mins Daily",
  ageLimit: "14 years & above",
  accessLabel: "Zoom Live",
  youtubePrice: 179,
  instagramPrice: 45,
  timingSlot: "4:30 – 5:30 AM IST",
  slotsText: "4:30 – 5:30 AM IST",
  price: 699,
  originalPrice: 999,
  capacity: 50,
  instructorName: "Sushii",
  description: "",
  descriptionKn: "",
  highlightsText:
    "21 Days Interactive Zoom Live Sessions\nAge Limit: 14 Years & Above\nBilingual Instruction (Kannada & English)\n24-Hour Class Replays & WhatsApp Community",
  zoomLink: "",
  whatsappGroupLink: "",
  image: "challenge-21",
  gallery: [],
  status: "open",
  isFeatured: true,
  isActive: true,
  billingMode: "one_time",
  subscriptionConfig: { ...DEFAULT_SUBSCRIPTION_CONFIG }
};

const POSTER_PRESETS = [
  { value: "weight-loss-3m", label: "3 Months Weight Loss Transformation" },
  { value: "challenge-21", label: "21-Day Yoga Challenge Poster" },
  { value: "challenge-batch-2", label: "21-Day Transformation Batch 2" },
  { value: "fit-and-flow", label: "Fit & Flow Poster" },
  { value: "online-classes", label: "Online Classes Poster" },
  { value: "temple-meditation", label: "Temple Meditation Visual" },
  { value: "himalaya-peak", label: "Himalaya Sadhana Visual" }
];

export const SpecialEventsPage = () => {
  const {
    specialEvents = [],
    registrations = [],
    createSpecialEventMutation,
    updateSpecialEventMutation,
    deleteSpecialEventMutation,
    showToast
  } = useOutletContext();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [viewingRosterEvent, setViewingRosterEvent] = useState(null);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (ev) => {
    const ytOpt = (ev.altAccessOptions || []).find((o) => o.platform === "youtube");
    const igOpt = (ev.altAccessOptions || []).find((o) => o.platform === "instagram");
    setEditingId(ev._id);
    setForm({
      title: ev.title || "",
      titleKn: ev.titleKn || "",
      badge: ev.badge || "SPECIAL BATCH · LIMITED SEATS",
      eventDateLabel: ev.eventDateLabel || "",
      startDate: ev.startDate ? new Date(ev.startDate).toISOString().slice(0, 10) : "",
      endDate: ev.endDate ? new Date(ev.endDate).toISOString().slice(0, 10) : "",
      duration: ev.duration || "21 Days · 60 Mins Daily",
      ageLimit: ev.ageLimit || "",
      accessLabel: ev.accessLabel || "Zoom Live",
      youtubePrice: ytOpt ? ytOpt.price : "",
      instagramPrice: igOpt ? igOpt.price : "",
      timingSlot: ev.timingSlot || "",
      slotsText: Array.isArray(ev.slots) && ev.slots.length > 0 ? ev.slots.join(", ") : ev.timingSlot || "",
      price: ev.price ?? 699,
      originalPrice: ev.originalPrice ?? 0,
      capacity: ev.capacity ?? 50,
      instructorName: ev.instructorName || "Sushii",
      description: ev.description || "",
      descriptionKn: ev.descriptionKn || "",
      highlightsText: Array.isArray(ev.highlights) ? ev.highlights.join("\n") : "",
      zoomLink: ev.zoomLink || "",
      whatsappGroupLink: ev.whatsappGroupLink || "",
      image: ev.image || "challenge-21",
      gallery: Array.isArray(ev.gallery)
        ? ev.gallery.map((g) => ({
            image: g.image || "",
            label: g.label || "",
            tag: g.tag || ""
          }))
        : [],
      status: ev.status || "open",
      isFeatured: Boolean(ev.isFeatured),
      isActive: ev.isActive !== false,
      billingMode: ev.billingMode || "one_time",
      subscriptionConfig: {
        ...DEFAULT_SUBSCRIPTION_CONFIG,
        ...(ev.subscriptionConfig || {})
      }
    });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const parsedSlots = form.slotsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const altAccessOptions = [];
    if (Number(form.youtubePrice) > 0) {
      altAccessOptions.push({
        platform: "youtube",
        label: "YouTube Membership",
        price: Number(form.youtubePrice),
        url: "https://www.youtube.com/@sushiidays",
        note: "Join via @sushiidays YouTube Channel Membership"
      });
    }
    if (Number(form.instagramPrice) > 0) {
      altAccessOptions.push({
        platform: "instagram",
        label: "Instagram Subscribers",
        price: Number(form.instagramPrice),
        url: "https://www.instagram.com/sushiidays/",
        note: "Join via @sushiidays Instagram Subscription"
      });
    }

    const payload = {
      title: form.title.trim(),
      titleKn: form.titleKn.trim() || form.title.trim(),
      badge: form.badge.trim(),
      eventDateLabel: form.eventDateLabel.trim(),
      startDate: form.startDate || new Date().toISOString().slice(0, 10),
      endDate: form.endDate || undefined,
      duration: form.duration.trim(),
      ageLimit: form.ageLimit.trim(),
      accessLabel: form.accessLabel.trim() || "Zoom Live",
      memberPrice: 0,
      altAccessOptions,
      timingSlot: parsedSlots[0] || form.timingSlot.trim(),
      slots: parsedSlots.length > 0 ? parsedSlots : [form.timingSlot.trim()],
      price: Number(form.price),
      originalPrice: Number(form.originalPrice) || 0,
      capacity: Number(form.capacity) || 50,
      instructorName: form.instructorName.trim() || "Sushii",
      description: form.description.trim(),
      descriptionKn: form.descriptionKn.trim() || form.description.trim(),
      highlights: form.highlightsText
        .split("\n")
        .map((h) => h.trim())
        .filter(Boolean),
      zoomLink: form.zoomLink.trim(),
      whatsappGroupLink: form.whatsappGroupLink.trim(),
      image: form.image.trim() || "challenge-21",
      gallery: (form.gallery || [])
        .filter((g) => g.image && g.image.trim())
        .map((g) => ({
          image: g.image.trim(),
          label: (g.label || "").trim(),
          tag: (g.tag || "").trim().toLowerCase()
        })),
      status: form.status,
      isFeatured: Boolean(form.isFeatured),
      isActive: Boolean(form.isActive),
      billingMode: form.billingMode || "one_time",
      subscriptionConfig: form.subscriptionConfig || DEFAULT_SUBSCRIPTION_CONFIG
    };

    if (editingId) {
      updateSpecialEventMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            setIsModalOpen(false);
            showToast(`Special Event "${payload.title}" updated successfully!`);
          },
          onError: (err) => showToast(err.message || "Failed to update special event")
        }
      );
    } else {
      createSpecialEventMutation.mutate(payload, {
        onSuccess: () => {
          setIsModalOpen(false);
          showToast(`Special Event "${payload.title}" published to storefront!`);
        },
        onError: (err) => showToast(err.message || "Failed to create special event")
      });
    }
  };

  const getStorefrontBaseUrl = () =>
    import.meta.env.VITE_STOREFRONT_URL ||
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "http://localhost:5173"
      : "https://sushiidays.com");

  const handleCopyEventLink = async (ev) => {
    const link = `${getStorefrontBaseUrl()}/?event=${encodeURIComponent(ev.slug || ev._id)}`;
    try {
      await navigator.clipboard.writeText(link);
      showToast(`Registration link copied: ${link}`);
    } catch {
      window.prompt("Copy registration link:", link);
    }
  };

  const handleDelete = (ev) => {
    if (!window.confirm(`Delete or deactivate "${ev.title} · ${ev.eventDateLabel}"?`)) return;
    deleteSpecialEventMutation.mutate(ev._id, {
      onSuccess: () => showToast(`Special Event "${ev.title}" removed/deactivated.`),
      onError: (err) => showToast(err.message || "Failed to delete special event")
    });
  };

  const getEventParticipants = (ev) => {
    const matched = registrations.filter(
      (r) =>
        (r.specialEventId && String(r.specialEventId) === String(ev._id)) ||
        (r.registrationType === "special_event" && r.workshopId === ev.slug)
    );
    // Hide stale pending attempts for any participant who already completed payment
    const paidPhones = new Set(
      matched
        .filter((r) => r.paymentStatus === "completed")
        .map((r) => String(r.whatsapp || "").replace(/[^0-9]/g, "").slice(-10))
        .filter(Boolean)
    );
    return matched.filter((r) => {
      if (r.paymentStatus === "completed") return true;
      const last10 = String(r.whatsapp || "").replace(/[^0-9]/g, "").slice(-10);
      return !last10 || !paidPhones.has(last10);
    });
  };

  const isSaving = createSpecialEventMutation.isPending || updateSpecialEventMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C3325]">
            Special Events &amp; Challenge Batches
          </h2>
          <p className="text-[13px] text-[#5C665F]">
            Launch special batches like &ldquo;21 Days Yoga Challenge · 30th November&rdquo;, set custom fees, and track instant Razorpay registrations.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          type="button"
          size="lg"
          className="self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Create Special Event</span>
        </Button>
      </div>

      {/* Special Events Grid */}
      {specialEvents.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Sparkles className="h-10 w-10 text-accent mx-auto" />
          <h3 className="text-lg font-bold text-primary">No Special Events Yet</h3>
          <p className="text-[13px] text-muted-foreground max-w-md mx-auto">
            Create your first special event or challenge batch so visitors can register and pay directly on the homepage.
          </p>
          <Button onClick={openCreateModal} type="button" size="lg">
            <span>+ Create Special Event</span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {specialEvents.map((ev) => {
            const participants = getEventParticipants(ev);
            const paidParticipants = participants.filter((p) => p.paymentStatus === "completed");
            const paidCount = ev.enrolledCount ?? paidParticipants.length;
            const revenue =
              ev.paidRevenue ??
              paidParticipants.reduce((sum, p) => sum + (p.amount || 0), 0);
            const occupancyPct = Math.min(100, Math.round((paidCount / (ev.capacity || 50)) * 100));

            return (
              <Card
                key={ev._id}
                className="p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="warning" className="uppercase tracking-wider">
                          {ev.eventDateLabel}
                        </Badge>
                        <Badge
                          variant={
                            ev.isActive && ev.status === "open"
                              ? "success"
                              : ev.status === "full"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {ev.isActive ? ev.status.toUpperCase() : "HIDDEN"}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-extrabold text-primary leading-snug">
                        {ev.title}
                      </h3>
                      <p className="text-[12px] text-muted-foreground">
                        {ev.duration} · Instructor: <strong className="text-primary">{ev.instructorName}</strong>
                        {ev.ageLimit && (
                          <>
                            {" "}· Age: <strong className="text-primary">{ev.ageLimit}</strong>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#52796F] block">
                        {ev.accessLabel || "Zoom Live"}
                      </span>
                      <span className="text-2xl font-black text-primary tabular-nums block leading-none">
                        ₹{ev.price}
                      </span>
                      {ev.originalPrice > ev.price && (
                        <span className="text-[11px] text-muted-foreground line-through tabular-nums">
                          ₹{ev.originalPrice}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Alternate Platform Memberships */}
                  {Array.isArray(ev.altAccessOptions) && ev.altAccessOptions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {ev.altAccessOptions.map((opt, idx) => (
                        <Badge key={idx} variant="warning">
                          {opt.label}: ₹{opt.price}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Slots */}
                  <div className="flex flex-wrap gap-1.5">
                    {(ev.slots?.length ? ev.slots : [ev.timingSlot]).map((slot) => (
                      <Badge key={slot} variant="outline" className="rounded-lg font-semibold text-primary">
                        ⏰ {slot}
                      </Badge>
                    ))}
                  </div>

                  {/* Enrollment Progress */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-muted-foreground">
                        Paid Registrations:{" "}
                        <strong className="text-primary">
                          {paidCount} / {ev.capacity}
                        </strong>
                      </span>
                      <span className="font-bold text-[#0E6848]">
                        Revenue: ₹{revenue.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${occupancyPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setViewingRosterEvent({ ...ev, participants })}
                  >
                    <Users className="h-4 w-4" />
                    <span>View Roster ({participants.length})</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyEventLink(ev)}
                      title="Copy direct registration link"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Copy Link</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(ev)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Fee / Details</span>
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleDelete(ev)}
                      title="Delete or Deactivate"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal (Radix Dialog) */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Special Event" : "Create Special Event / Batch"}
            </DialogTitle>
            <DialogDescription>
              Users will see this prominently and pay the exact registration fee set below via Razorpay.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="overflow-y-auto max-h-[75vh]">
            <div className="p-6 space-y-4">
              <ImageUploadField
                label="Event Poster Photo (Upload to Cloudflare R2 or pick a preset below)"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="special-events"
                placeholder="Upload photo or select a preset below"
              />

              {/* Auto-Transition Gallery Photos (Before / After Slides) */}
              <div className="p-4 rounded-2xl bg-secondary/50 border border-border space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                      Transition / Gallery Photos (Auto-Slides Every 3.2s)
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Add 2+ photos (e.g. Before &amp; After Transformation) to auto-transition on the event card.
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        gallery: [
                          ...(prev.gallery || []),
                          {
                            image: "",
                            label: (prev.gallery || []).length === 0 ? "Before" : "After Transformation",
                            tag: (prev.gallery || []).length === 0 ? "before" : "after"
                          }
                        ]
                      }))
                    }
                    className="h-8 text-[11.5px] border border-border"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Add Transition Photo</span>
                  </Button>
                </div>

                {(form.gallery || []).length === 0 ? (
                  <p className="text-[11.5px] text-muted-foreground italic">
                    No transition slides added (uses the single Event Poster Photo above).
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {(form.gallery || []).map((slide, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white border border-border space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            Slide {idx + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                gallery: (prev.gallery || []).filter((_, i) => i !== idx)
                              }))
                            }
                            className="h-7 px-2 text-xs text-destructive hover:bg-red-50"
                          >
                            Remove
                          </Button>
                        </div>

                        <ImageUploadField
                          label=""
                          compact
                          folder="special-events"
                          value={slide.image || ""}
                          onChange={(url) =>
                            setForm((prev) => {
                              const next = [...(prev.gallery || [])];
                              next[idx] = { ...next[idx], image: url };
                              return { ...prev, gallery: next };
                            })
                          }
                          placeholder="Upload slide photo to Cloudflare R2 or paste URL"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <Input
                            type="text"
                            placeholder="Caption label (e.g. Before / After Transformation)"
                            value={slide.label || ""}
                            onChange={(e) =>
                              setForm((prev) => {
                                const next = [...(prev.gallery || [])];
                                next[idx] = { ...next[idx], label: e.target.value };
                                return { ...prev, gallery: next };
                              })
                            }
                            className="h-9 text-[12px]"
                          />
                          <Select
                            value={slide.tag || "none"}
                            onValueChange={(val) =>
                              setForm((prev) => {
                                const next = [...(prev.gallery || [])];
                                next[idx] = { ...next[idx], tag: val === "none" ? "" : val };
                                return { ...prev, gallery: next };
                              })
                            }
                          >
                            <SelectTrigger className="h-9 text-[12px]">
                              <SelectValue placeholder="Badge color" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="before">Before (Amber Badge)</SelectItem>
                              <SelectItem value="after">After (Green Badge)</SelectItem>
                              <SelectItem value="none">No Badge</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label>Event Title *</Label>
                  <Input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. 21 Days Yoga Challenge"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Kannada Title (Optional)</Label>
                  <Input
                    type="text"
                    value={form.titleKn}
                    onChange={(e) => setForm({ ...form, titleKn: e.target.value })}
                    placeholder="e.g. 21 ದಿನಗಳ ಯೋಗ ಚಾಲೆಂಜ್"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <Label>Date Label *</Label>
                  <Input
                    type="text"
                    required
                    value={form.eventDateLabel}
                    onChange={(e) => setForm({ ...form, eventDateLabel: e.target.value })}
                    placeholder="e.g. 30th November"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Start Date *</Label>
                  <Input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Duration</Label>
                  <Input
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="21 Days · 60 Mins Daily"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <Label>Zoom Live Fee (₹) *</Label>
                  <Input
                    type="number"
                    required
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Original Price (₹, optional)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Max Seats (Capacity) *</Label>
                  <Input
                    type="number"
                    required
                    min={1}
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <Label>Age Limit</Label>
                  <Input
                    type="text"
                    value={form.ageLimit}
                    onChange={(e) => setForm({ ...form, ageLimit: e.target.value })}
                    placeholder="e.g. 14 years & above"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>YouTube Membership (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.youtubePrice}
                    onChange={(e) => setForm({ ...form, youtubePrice: e.target.value })}
                    placeholder="179"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Instagram Subscribers (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.instagramPrice}
                    onChange={(e) => setForm({ ...form, instagramPrice: e.target.value })}
                    placeholder="45"
                  />
                </div>
              </div>

              <SubscriptionConfigFields
                billingMode={form.billingMode}
                subscriptionConfig={form.subscriptionConfig}
                onBillingModeChange={(val) => setForm({ ...form, billingMode: val })}
                onSubscriptionConfigChange={(cfg) =>
                  setForm({ ...form, subscriptionConfig: cfg })
                }
              />

              <div className="space-y-1.5">
                <Label>Timing Slot(s) (comma-separated for multiple choices) *</Label>
                <Input
                  type="text"
                  required
                  value={form.slotsText}
                  onChange={(e) => setForm({ ...form, slotsText: e.target.value })}
                  placeholder="4:30 – 5:30 AM IST"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Description *</Label>
                <Textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the special batch transformation, daily schedule, and who it's for..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Highlights / Perks (one per line)</Label>
                <Textarea
                  rows={3}
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <Label>Poster Image Preset</Label>
                  <Select
                    value={POSTER_PRESETS.some((p) => p.value === form.image) ? form.image : ""}
                    onValueChange={(val) => setForm({ ...form, image: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose preset or upload below" />
                    </SelectTrigger>
                    <SelectContent>
                      {POSTER_PRESETS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Instructor</Label>
                  <Input
                    type="text"
                    value={form.instructorName}
                    onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(val) => setForm({ ...form, status: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open for Registration</SelectItem>
                      <SelectItem value="upcoming">Upcoming</SelectItem>
                      <SelectItem value="full">Full / Sold Out</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
                <div className="space-y-1.5">
                  <Label>Private Zoom Link (Admin Only)</Label>
                  <Input
                    type="text"
                    value={form.zoomLink}
                    onChange={(e) => setForm({ ...form, zoomLink: e.target.value })}
                    placeholder="https://zoom.us/j/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>WhatsApp Group Invite Link (Unlocked After Payment)</Label>
                  <Input
                    type="url"
                    value={form.whatsappGroupLink}
                    onChange={(e) => setForm({ ...form, whatsappGroupLink: e.target.value })}
                    placeholder="https://chat.whatsapp.com/..."
                  />
                </div>
              </div>

              <div className="flex items-center gap-5 pt-1">
                <label className="flex items-center gap-2 text-[12.5px] font-bold text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 accent-[#1C3325]"
                  />
                  <span>Show on Website</span>
                </label>
                <label className="flex items-center gap-2 text-[12.5px] font-bold text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="w-4 h-4 accent-[#1C3325]"
                  />
                  <span>Featured</span>
                </label>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : editingId ? "Save Changes" : "Publish Special Event"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Participants Roster Modal (Radix Dialog) */}
      <Dialog
        open={Boolean(viewingRosterEvent)}
        onOpenChange={(open) => !open && setViewingRosterEvent(null)}
      >
        <DialogContent className="max-w-3xl">
          {viewingRosterEvent && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {viewingRosterEvent.title} · {viewingRosterEvent.eventDateLabel}
                </DialogTitle>
                <DialogDescription>
                  Registered participants ({viewingRosterEvent.participants.length})
                </DialogDescription>
              </DialogHeader>

              <div className="p-5 overflow-y-auto max-h-[68vh]">
                {viewingRosterEvent.participants.length === 0 ? (
                  <p className="text-center py-10 text-muted-foreground text-[13.5px]">
                    No registrations recorded for this special event yet.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Booking ID</TableHead>
                        <TableHead>Participant</TableHead>
                        <TableHead>WhatsApp</TableHead>
                        <TableHead>Slot</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewingRosterEvent.participants.map((p) => (
                        <TableRow key={p._id || p.bookingId}>
                          <TableCell className="font-mono font-bold text-[12px]">
                            {p.bookingId}
                          </TableCell>
                          <TableCell>
                            <div className="font-bold text-primary">{p.fullName}</div>
                            <div className="text-[11px] text-muted-foreground">{p.email}</div>
                          </TableCell>
                          <TableCell>
                            <a
                              href={`https://wa.me/91${String(p.whatsapp || "").replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                                `Namaskara ${p.fullName}! Welcome to ${viewingRosterEvent.title} (${viewingRosterEvent.eventDateLabel}).`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#0E6848] font-semibold text-[12px] hover:underline"
                            >
                              +91 {String(p.whatsapp || "").slice(-10)}
                            </a>
                          </TableCell>
                          <TableCell className="text-[12px] font-medium">{p.slot}</TableCell>
                          <TableCell className="font-bold">₹{p.amount}</TableCell>
                          <TableCell>
                            <Badge variant={p.paymentStatus === "completed" ? "success" : "warning"}>
                              {(p.paymentStatus || "pending").toUpperCase()}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

