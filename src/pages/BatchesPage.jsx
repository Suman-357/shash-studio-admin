import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FolderPlus,
  PlusCircle,
  AlarmClock,
  Users,
  Pencil,
  RefreshCw,
  MessageCircle,
  LayoutGrid,
  List,
  Share2
} from "lucide-react";
import { CustomSelect } from "../components/common/CustomSelect";
import { ImageUploadField } from "../components/common/ImageUploadField";
import {
  SubscriptionConfigFields,
  DEFAULT_SUBSCRIPTION_CONFIG
} from "../components/common/SubscriptionConfigFields";
import { getBatchRoster } from "../utils/batchRoster";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

export const BatchesPage = () => {
  const {
    batches = [],
    registrations = [],
    sections = [],
    createBatchMutation,
    updateBatchMutation,
    rescheduleBatchMutation,
    createSectionMutation,
    showToast
  } = useOutletContext();

  const [viewingBatch, setViewingBatch] = useState(null);
  const [editingBatch, setEditingBatch] = useState(null);
  const [reschedulingBatch, setReschedulingBatch] = useState(null);
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [sectionFilter, setSectionFilter] = useState("all");
  const [viewMode, setViewMode] = useState(() => localStorage.getItem("shash_batches_view_v2") || "grid");

  const handleSetViewMode = (mode) => {
    setViewMode(mode);
    localStorage.setItem("shash_batches_view_v2", mode);
  };

  const handleCopyBatchLink = async (b) => {
    const baseUrl =
      import.meta.env.VITE_STOREFRONT_URL ||
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:5173"
        : "https://sushiidays.com");
    const slugOrId = b.workshopId?.slug || b.workshopId?._id || b._id;
    const link = `${baseUrl}/?batch=${encodeURIComponent(slugOrId)}`;
    try {
      await navigator.clipboard.writeText(link);
      showToast(`Batch registration link copied: ${link}`);
    } catch {
      window.prompt("Copy batch registration link:", link);
    }
  };

  const [newBatchForm, setNewBatchForm] = useState({
    title: "",
    section: "yoga",
    slotTime: "5:30 AM – 6:30 AM IST",
    capacity: 20,
    workshopId: "21day",
    instructorName: "Sushii",
    zoomLink: "https://zoom.us/j/shash-live",
    whatsappGroupLink: "",
    startDate: "2026-08-01",
    endDate: "2026-08-21",
    billingMode: "one_time",
    subscriptionConfig: { ...DEFAULT_SUBSCRIPTION_CONFIG }
  });

  const [newSectionForm, setNewSectionForm] = useState({
    name: "",
    nameKn: "",
    emoji: "✨",
    tagline: "",
    taglineKn: "",
    badge: "",
    badgeKn: "",
    accentColor: "#1C3325"
  });

  const [rescheduleBatchForm, setRescheduleBatchForm] = useState({
    newSlotTime: "",
    reason: ""
  });

  const handleCreateSection = (e) => {
    e.preventDefault();
    if (!newSectionForm.name || !newSectionForm.nameKn) return;
    createSectionMutation.mutate(newSectionForm, {
      onSuccess: () => {
        setIsCreatingSection(false);
        setNewSectionForm({
          name: "",
          nameKn: "",
          emoji: "✨",
          tagline: "",
          taglineKn: "",
          badge: "",
          badgeKn: "",
          accentColor: "#1C3325"
        });
        showToast(`Section "${newSectionForm.name}" created in MongoDB collection!`);
      },
      onError: (err) => {
        showToast(err.message || "Failed to create section");
      }
    });
  };

  const handleCreateBatch = (e) => {
    e.preventDefault();
    createBatchMutation.mutate(newBatchForm, {
      onSuccess: () => {
        setIsCreatingBatch(false);
        setNewBatchForm({
          title: "",
          section: "yoga",
          slotTime: "5:30 AM – 6:30 AM IST",
          capacity: 20,
          workshopId: "21day",
          instructorName: "Sushii",
          zoomLink: "https://zoom.us/j/shash-live",
          whatsappGroupLink: "",
          startDate: "2026-08-01",
          endDate: "2026-08-21",
          billingMode: "one_time",
          subscriptionConfig: { ...DEFAULT_SUBSCRIPTION_CONFIG }
        });
        showToast("New batch slot published to database!");
      },
      onError: (err) => {
        showToast(err.message || "Failed to create batch");
      }
    });
  };

  const handleSaveBatchEdit = (e) => {
    e.preventDefault();
    if (!editingBatch) return;
    updateBatchMutation.mutate(
      { id: editingBatch._id, data: editingBatch },
      {
        onSuccess: () => {
          setEditingBatch(null);
          showToast(`Batch "${editingBatch.title}" updated successfully!`);
        },
        onError: (err) => {
          showToast(err.message || "Failed to update batch");
        }
      }
    );
  };

  const handleExecuteBatchReschedule = (e) => {
    e.preventDefault();
    if (!reschedulingBatch || !rescheduleBatchForm.newSlotTime) return;
    rescheduleBatchMutation.mutate(
      { id: reschedulingBatch._id, payload: rescheduleBatchForm },
      {
        onSuccess: () => {
          setReschedulingBatch(null);
          setRescheduleBatchForm({ newSlotTime: "", reason: "" });
          showToast(`Batch rescheduled to "${rescheduleBatchForm.newSlotTime}". Students migrated!`);
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C3325]">
            Shala Batches & Slot Schedule
          </h2>
          <p className="text-[13px] text-[#5C665F]">
            Create new batches, adjust slot times, or migrate student cohorts with automatic audit tracking.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            onClick={() => setIsCreatingSection(true)}
            variant="outline"
            size="lg"
            type="button"
          >
            <FolderPlus className="h-4 w-4 text-accent" />
            <span>+ Add Section</span>
          </Button>
          <Button
            onClick={() => setIsCreatingBatch(true)}
            size="lg"
            type="button"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add New Batch Slot</span>
          </Button>
        </div>
      </div>

      {/* Dynamic Section Filter Tabs + View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSectionFilter("all")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-bold transition-all shrink-0 cursor-pointer ${
              sectionFilter === "all"
                ? "bg-[#1C3325] text-white shadow-2xs"
                : "bg-white text-[#5C665F] border border-[#E2DDD2] hover:bg-[#F3F0E8]"
            }`}
          >
            <span>🌿</span>
            <span>All Sections</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
              sectionFilter === "all" ? "bg-white/20 text-white" : "bg-[#EDE8DE] text-[#5C665F]"
            }`}>
              {batches.length}
            </span>
          </button>

          {sections.map((sec) => {
            const secKey = sec.slug || sec.id;
            const count = batches.filter(b => (b.section || b.workshopId?.section) === secKey).length;
            const isActive = sectionFilter === secKey;
            return (
              <button
                key={secKey}
                type="button"
                onClick={() => setSectionFilter(secKey)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-[#1C3325] text-white shadow-2xs"
                    : "bg-white text-[#5C665F] border border-[#E2DDD2] hover:bg-[#F3F0E8]"
                }`}
              >
                <span>{sec.emoji || "✨"}</span>
                <span>{sec.name}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? "bg-white/20 text-white" : "bg-[#EDE8DE] text-[#5C665F]"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid / Table View Switcher */}
        <div className="inline-flex items-center rounded-xl border border-[#E2DDD2] bg-white p-1 shrink-0 self-start sm:self-auto">
          <Button
            type="button"
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="sm"
            onClick={() => handleSetViewMode("grid")}
            className="h-8 px-3 text-[12px] gap-1.5"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Grid</span>
          </Button>
          <Button
            type="button"
            variant={viewMode === "table" ? "default" : "ghost"}
            size="sm"
            onClick={() => handleSetViewMode("table")}
            className="h-8 px-3 text-[12px] gap-1.5"
          >
            <List className="h-3.5 w-3.5" />
            <span>Table</span>
          </Button>
        </div>
      </div>

      {(() => {
        const filteredBatches = batches.filter((b) => {
          if (sectionFilter === "all") return true;
          const bSec = b.section || b.workshopId?.section || "yoga";
          return bSec === sectionFilter;
        });

        if (viewMode === "grid") {
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBatches.map((b) => {
                const enrolledCount =
                  b.enrolledCount ?? getBatchRoster(b, registrations).length;
                const capacity = b.capacity || 20;
                const occupancy = Math.min(100, Math.round((enrolledCount / capacity) * 100));
                const coverUrl =
                  typeof b.workshopId?.image === "string" && /^https?:\/\//i.test(b.workshopId.image.trim())
                    ? b.workshopId.image.trim()
                    : "";

                return (
                  <Card
                    key={b._id}
                    className="flex flex-col justify-between p-5 bg-[#FDFBF7] border border-[#2D4A37]/10 hover:border-[#2D4A37]/25 rounded-3xl shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="space-y-3.5">
                      {/* Storefront-matched Cover Photo (h-52 sm:h-56, rounded-2xl) */}
                      <div className="relative h-52 sm:h-56 w-full rounded-2xl overflow-hidden bg-neutral-100 shadow-inner">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={b.title}
                            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                            style={{ objectPosition: b.workshopId?.objectPosition || "center 50%" }}
                            loading="lazy"
                          />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center bg-[#EDE8DE]/60 text-muted-foreground text-[12px] p-4 text-center">
                            <span className="font-semibold text-[#1C3325]">No R2 cover photo uploaded</span>
                            <span className="text-[11px] mt-0.5">Click Edit to upload a photo</span>
                          </div>
                        )}

                        {/* Top-left Batch Code & Top-right Status */}
                        <div className="absolute top-3 left-3 z-10">
                          <Badge variant="secondary" className="font-mono text-[10px] bg-white/95 text-[#1C3325] shadow-xs">
                            {b.batchCode}
                          </Badge>
                        </div>
                        <div className="absolute top-3 right-3 z-10">
                          <Badge variant={b.status === "active" ? "success" : "warning"} className="shadow-xs">
                            {b.status}
                          </Badge>
                        </div>

                        {/* Bottom-left Schedule Pill (matches student portal card) */}
                        <div className="absolute bottom-3 left-3 z-10 pointer-events-none">
                          <span className="px-2.5 py-1 rounded-full bg-[#FDFBF7]/95 backdrop-blur-md text-[10.5px] font-bold text-[#1C3325] shadow-xs">
                            {b.section === "music" ? "🎵 Music" : b.section === "other" ? "🍃 Other" : "🧘 Yoga"} · {b.instructorName || "Sushii"}
                          </span>
                        </div>
                      </div>

                      {/* Title & Program */}
                      <div className="space-y-1">
                        <h3 className="font-sans text-lg font-bold text-[#1C3325] leading-snug">
                          {b.workshopId?.title || b.title}
                        </h3>
                        <p className="text-[12px] text-[#5B635E] font-medium line-clamp-1">
                          {b.title}
                        </p>
                      </div>

                      {/* Timing & Price Bar (matches student portal card) */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2D4A37]/10">
                        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1C3325] min-w-0">
                          <AlarmClock className="h-3.5 w-3.5 text-[#C26D38] shrink-0" />
                          <span className="truncate">{b.slotTime}</span>
                        </div>
                        <div className="shrink-0">
                          {typeof b.workshopId?.price === "number" && b.workshopId.price > 0 ? (
                            <span className="text-lg font-bold text-[#1C3325] whitespace-nowrap">
                              ₹{b.workshopId.price.toLocaleString("en-IN")}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-[#1C3325] text-white text-[10px] font-bold uppercase tracking-wide">
                              Enquire on WhatsApp
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Admin Occupancy Bar */}
                      <div>
                        <div className="flex justify-between text-[11.5px] font-semibold text-[#1C3325]">
                          <span>{enrolledCount} / {capacity} Students</span>
                          <span className="text-muted-foreground">
                            {Math.max(0, capacity - enrolledCount)} spots left
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full rounded-full bg-[#E2DDD2] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              occupancy >= 90 ? "bg-[#C26D38]" : "bg-[#1C3325]"
                            }`}
                            style={{ width: `${occupancy}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Admin Actions */}
                    <div className="mt-4 pt-3 border-t border-[#2D4A37]/10 flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setViewingBatch(b)}
                        className="flex-1 text-[12px] gap-1.5 rounded-full"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>Roster ({enrolledCount})</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleCopyBatchLink(b)}
                        title="Copy direct registration link"
                        className="rounded-full"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setEditingBatch(b)}
                        title="Edit batch settings"
                        className="rounded-full"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setReschedulingBatch(b);
                          setRescheduleBatchForm({ newSlotTime: b.slotTime, reason: "" });
                        }}
                        title="Reschedule slot timing"
                        className="rounded-full"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          );
        }

        return (
          /* Table Container (shadcn Table) */
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch Code</TableHead>
                <TableHead>Program &amp; Title</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Current Slot Timing</TableHead>
                <TableHead>Occupancy / Capacity</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBatches.map((b) => {
              const enrolledCount =
                b.enrolledCount ?? getBatchRoster(b, registrations).length;

              return (
                <TableRow key={b._id}>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono">
                      {b.batchCode}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-primary">{b.title}</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {b.section === "music" ? "🎵 Music" : b.section === "other" ? "🍃 Other" : "🧘 Yoga"}
                      </Badge>
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">
                      {b.workshopId?.title || "Flagship 21-Day"}
                    </div>
                  </TableCell>
                  <TableCell>
                    {typeof b.workshopId?.price === "number" && b.workshopId.price > 0 ? (
                      <span className="font-bold text-[#1C3325] text-[13.5px]">
                        ₹{b.workshopId.price.toLocaleString("en-IN")}
                      </span>
                    ) : (
                      <Badge variant="secondary" className="text-[11px]">
                        WhatsApp Enquiry
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 font-bold text-foreground">
                      <AlarmClock className="h-4 w-4 text-accent shrink-0" />
                      <span>{b.slotTime}</span>
                    </div>
                    {b.rescheduleReason && (
                      <div className="text-[11px] text-accent mt-0.5">
                        * {b.rescheduleReason}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="font-bold text-[13px]">
                      {enrolledCount} / {b.capacity} Students
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {Math.max(0, b.capacity - enrolledCount)} spots left
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-[13px] font-medium">{b.instructorName || "Sushii"}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={b.status === "active" ? "success" : "warning"}>
                      {b.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setViewingBatch(b)}
                        title="View enrolled students roster"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleCopyBatchLink(b)}
                        title="Copy direct registration link"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setEditingBatch(b)}
                        title="Edit batch settings"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setReschedulingBatch(b);
                          setRescheduleBatchForm({ newSlotTime: b.slotTime, reason: "" });
                        }}
                        title="Reschedule slot timing"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            </TableBody>
          </Table>
        );
      })()}

      {/* MODAL 1: VIEW BATCH ROSTER (Radix Dialog) */}
      <Dialog open={Boolean(viewingBatch)} onOpenChange={(open) => !open && setViewingBatch(null)}>
        <DialogContent className="max-w-2xl">
          {viewingBatch && (
            <>
              <DialogHeader>
                <div className="mb-1">
                  <Badge variant="secondary" className="font-mono">{viewingBatch.batchCode}</Badge>
                </div>
                <DialogTitle>{viewingBatch.title} • Student Roster</DialogTitle>
                <DialogDescription>
                  Slot Time: <strong>{viewingBatch.slotTime}</strong> • Instructor: {viewingBatch.instructorName}
                </DialogDescription>
              </DialogHeader>

              <div className="p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
                {(() => {
                  const roster = getBatchRoster(viewingBatch, registrations);

                  if (roster.length === 0) {
                    return (
                      <p className="text-center py-8 text-muted-foreground">
                        No paid students enrolled in this batch slot yet.
                      </p>
                    );
                  }

                  return roster.map((s, idx) => (
                    <div
                      key={s.bookingId || idx}
                      className="flex items-center justify-between rounded-xl border border-border bg-card p-3.5"
                    >
                      <div>
                        <div className="font-bold text-primary text-[14px]">
                          {idx + 1}. {s.fullName}
                        </div>
                        <div className="text-[12px] text-muted-foreground mt-0.5">
                          Booking ID: <strong className="font-mono">{s.bookingId}</strong> • Health: {s.healthNotes || "beginner"}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant={s.paymentStatus === "completed" ? "success" : "warning"}>
                          {s.paymentStatus}
                        </Badge>
                        <Button asChild variant="outline" size="icon">
                          <a
                            href={`https://wa.me/91${String(s.whatsapp || "").slice(-10)}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="h-4 w-4 text-[#0E6848]" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  ));
                })()}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewingBatch(null)}>
                  Close Roster
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL 2: RESCHEDULE ENTIRE BATCH (Radix Dialog) */}
      <Dialog open={Boolean(reschedulingBatch)} onOpenChange={(open) => !open && setReschedulingBatch(null)}>
        <DialogContent className="max-w-lg">
          {reschedulingBatch && (
            <form onSubmit={handleExecuteBatchReschedule}>
              <DialogHeader>
                <DialogTitle>Reschedule Batch Slot Timing</DialogTitle>
                <DialogDescription>
                  Batch: <strong>{reschedulingBatch.title}</strong> (Currently: {reschedulingBatch.slotTime})
                </DialogDescription>
              </DialogHeader>

              <div className="p-6 space-y-4">
                <div className="rounded-xl bg-[#FEF3D6] p-3 text-[12.5px] text-[#945B09] border border-[#945B09]/20">
                  ⚠️ <strong>Notice:</strong> Changing this slot timing will automatically migrate all enrolled students and append an entry to their <code>rescheduleHistory</code> audit trail.
                </div>

                <div className="space-y-1.5">
                  <Label>New Slot Timing *</Label>
                  <Input
                    type="text"
                    required
                    value={rescheduleBatchForm.newSlotTime}
                    onChange={(e) => setRescheduleBatchForm({ ...rescheduleBatchForm, newSlotTime: e.target.value })}
                    placeholder="e.g. 6:00 AM – 7:00 AM IST"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Reason for Reschedule *</Label>
                  <Textarea
                    rows={3}
                    required
                    value={rescheduleBatchForm.reason}
                    onChange={(e) => setRescheduleBatchForm({ ...rescheduleBatchForm, reason: e.target.value })}
                    placeholder="e.g. Studio schedule adjustment for Mysore sunrise..."
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReschedulingBatch(null)}>
                  Cancel
                </Button>
                <Button type="submit">Confirm &amp; Migrate Students</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL 3: CREATE NEW BATCH SLOT (Radix Dialog) */}
      <Dialog open={isCreatingBatch} onOpenChange={setIsCreatingBatch}>
        <DialogContent className="max-w-xl">
          <form onSubmit={handleCreateBatch} className="overflow-y-auto max-h-[82vh]">
            <DialogHeader>
              <DialogTitle>Create New Batch Slot</DialogTitle>
              <DialogDescription>
                Add a new daily class time slot to the shala schedule.
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-3.5">
              <div className="space-y-1.5">
                <Label>Batch Title *</Label>
                <Input
                  type="text"
                  required
                  value={newBatchForm.title}
                  onChange={(e) => setNewBatchForm({ ...newBatchForm, title: e.target.value })}
                  placeholder="e.g. Evening Mysore Wind-Down Batch"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Section / Discipline *</Label>
                <CustomSelect
                  value={newBatchForm.section}
                  onChange={(e) => setNewBatchForm({ ...newBatchForm, section: e.target.value })}
                  options={sections.map((sec) => ({
                    value: sec.slug || sec.id,
                    label: sec.name,
                    labelKn: sec.nameKn,
                    emoji: sec.emoji || "✨",
                    icon: sec.icon
                  }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Slot Timing *</Label>
                  <Input
                    type="text"
                    required
                    value={newBatchForm.slotTime}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, slotTime: e.target.value })}
                    placeholder="e.g. 7:00 PM – 8:00 PM IST"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Capacity *</Label>
                  <Input
                    type="number"
                    required
                    min={1}
                    max={100}
                    value={newBatchForm.capacity}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, capacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Start Date *</Label>
                  <Input
                    type="date"
                    required
                    value={newBatchForm.startDate}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>End Date *</Label>
                  <Input
                    type="date"
                    required
                    value={newBatchForm.endDate}
                    onChange={(e) => setNewBatchForm({ ...newBatchForm, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Instructor Name</Label>
                <Input
                  type="text"
                  value={newBatchForm.instructorName}
                  onChange={(e) => setNewBatchForm({ ...newBatchForm, instructorName: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Live Zoom Meeting Link</Label>
                <Input
                  type="url"
                  value={newBatchForm.zoomLink}
                  onChange={(e) => setNewBatchForm({ ...newBatchForm, zoomLink: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>WhatsApp Group Invite Link (Unlocked After Payment)</Label>
                <Input
                  type="url"
                  value={newBatchForm.whatsappGroupLink}
                  onChange={(e) => setNewBatchForm({ ...newBatchForm, whatsappGroupLink: e.target.value })}
                  placeholder="https://chat.whatsapp.com/..."
                />
                <p className="text-[11px] text-muted-foreground">
                  Tip: Turn ON &ldquo;Approve New Members&rdquo; in WhatsApp Group Settings so only paid students are approved.
                </p>
              </div>

              <SubscriptionConfigFields
                billingMode={newBatchForm.billingMode}
                subscriptionConfig={newBatchForm.subscriptionConfig}
                onBillingModeChange={(val) => setNewBatchForm({ ...newBatchForm, billingMode: val })}
                onSubscriptionConfigChange={(cfg) =>
                  setNewBatchForm({ ...newBatchForm, subscriptionConfig: cfg })
                }
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreatingBatch(false)}>
                Cancel
              </Button>
              <Button type="submit">Publish Batch</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 4: EDIT BATCH SETTINGS (Radix Dialog) */}
      <Dialog open={Boolean(editingBatch)} onOpenChange={(open) => !open && setEditingBatch(null)}>
        <DialogContent className="max-w-xl">
          {editingBatch && (
            <form onSubmit={handleSaveBatchEdit} className="overflow-y-auto max-h-[82vh]">
              <DialogHeader>
                <DialogTitle>Edit Batch Settings</DialogTitle>
                <DialogDescription>{editingBatch.batchCode}</DialogDescription>
              </DialogHeader>

              <div className="p-6 space-y-3.5">
                <div className="space-y-1.5">
                  <Label>Batch Title</Label>
                  <Input
                    type="text"
                    value={editingBatch.title}
                    onChange={(e) => setEditingBatch({ ...editingBatch, title: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Section / Discipline *</Label>
                  <CustomSelect
                    value={editingBatch.section || "yoga"}
                    onChange={(e) => setEditingBatch({ ...editingBatch, section: e.target.value })}
                    options={sections.map((sec) => ({
                      value: sec.slug || sec.id,
                      label: sec.name,
                      labelKn: sec.nameKn,
                      emoji: sec.emoji || "✨",
                      icon: sec.icon
                    }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Slot Timing</Label>
                    <Input
                      type="text"
                      value={editingBatch.slotTime}
                      onChange={(e) => setEditingBatch({ ...editingBatch, slotTime: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Capacity</Label>
                    <Input
                      type="number"
                      value={editingBatch.capacity}
                      onChange={(e) => setEditingBatch({ ...editingBatch, capacity: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Batch Price (₹)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={editingBatch.workshopPrice ?? editingBatch.workshopId?.price ?? 0}
                      onChange={(e) =>
                        setEditingBatch({ ...editingBatch, workshopPrice: e.target.value })
                      }
                      placeholder="e.g. 699 (0 for WhatsApp Enquiry)"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Set to 0 for WhatsApp Enquiry only.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select
                      value={editingBatch.status || "upcoming"}
                      onValueChange={(val) => setEditingBatch({ ...editingBatch, status: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <ImageUploadField
                  label="Batch Cover Photo (Cloudflare R2)"
                  value={editingBatch.workshopImage ?? editingBatch.workshopId?.image ?? ""}
                  onChange={(url) =>
                    setEditingBatch({
                      ...editingBatch,
                      workshopImage: url,
                      workshopObjectPosition: editingBatch.workshopObjectPosition || "center 50%"
                    })
                  }
                  folder="batches"
                  placeholder="Upload a photo to update this batch's storefront image"
                />

                {/* Live Photo Framing / Focal Crop Position */}
                {(() => {
                  const previewUrl = editingBatch.workshopImage ?? editingBatch.workshopId?.image ?? "";
                  const isHttpUrl = typeof previewUrl === "string" && /^https?:\/\//i.test(previewUrl.trim());
                  const currentPos =
                    editingBatch.workshopObjectPosition ??
                    editingBatch.workshopId?.objectPosition ??
                    "center 50%";
                  const percentMatch = String(currentPos).match(/(\d+)%/);
                  const currentPercent = percentMatch
                    ? Math.min(100, Math.max(0, Number(percentMatch[1])))
                    : currentPos.includes("top")
                    ? 10
                    : currentPos.includes("bottom")
                    ? 90
                    : 50;

                  const setPercent = (val) =>
                    setEditingBatch({
                      ...editingBatch,
                      workshopObjectPosition: `center ${val}%`
                    });

                  return (
                    <div className="space-y-2.5 rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label className="text-[12.5px] font-semibold text-[#1C3325]">
                          Photo Framing (Card Crop Position)
                        </Label>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          center {currentPercent}%
                        </span>
                      </div>

                      {isHttpUrl && (
                        <div className="relative h-40 w-full rounded-xl overflow-hidden bg-neutral-200 border border-[#2D4A37]/15">
                          <img
                            src={previewUrl.trim()}
                            alt="Card crop preview"
                            className="h-full w-full object-cover transition-all duration-150"
                            style={{ objectPosition: `center ${currentPercent}%` }}
                          />
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-[#1C3325]">
                            Live Storefront Card Preview
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-muted-foreground shrink-0">Top</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={currentPercent}
                          onChange={(e) => setPercent(Number(e.target.value))}
                          className="w-full accent-[#1C3325] cursor-pointer"
                        />
                        <span className="text-[11px] text-muted-foreground shrink-0">Bottom</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: "Top (15%)", val: 15 },
                          { label: "Upper (35%)", val: 35 },
                          { label: "Center (50%)", val: 50 },
                          { label: "Lower (75%)", val: 75 },
                          { label: "Bottom (88%)", val: 88 }
                        ].map((preset) => (
                          <Button
                            key={preset.val}
                            type="button"
                            variant={currentPercent === preset.val ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPercent(preset.val)}
                            className="h-7 px-2.5 text-[11px]"
                          >
                            {preset.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-1.5">
                  <Label>Zoom Link</Label>
                  <Input
                    type="url"
                    value={editingBatch.zoomLink || ""}
                    onChange={(e) => setEditingBatch({ ...editingBatch, zoomLink: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>WhatsApp Group Invite Link (Unlocked After Payment)</Label>
                  <Input
                    type="url"
                    value={editingBatch.whatsappGroupLink || ""}
                    onChange={(e) => setEditingBatch({ ...editingBatch, whatsappGroupLink: e.target.value })}
                    placeholder="https://chat.whatsapp.com/..."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Tip: Turn ON &ldquo;Approve New Members&rdquo; in WhatsApp Group Settings so only paid students are approved.
                  </p>
                </div>

                <SubscriptionConfigFields
                  billingMode={editingBatch.billingMode || "one_time"}
                  subscriptionConfig={editingBatch.subscriptionConfig || DEFAULT_SUBSCRIPTION_CONFIG}
                  onBillingModeChange={(val) =>
                    setEditingBatch({ ...editingBatch, billingMode: val })
                  }
                  onSubscriptionConfigChange={(cfg) =>
                    setEditingBatch({ ...editingBatch, subscriptionConfig: cfg })
                  }
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingBatch(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL 5: ADD NEW SECTION TO MONGODB COLLECTION (Radix Dialog) */}
      <Dialog open={isCreatingSection} onOpenChange={setIsCreatingSection}>
        <DialogContent className="max-w-xl">
          <form onSubmit={handleCreateSection} className="overflow-y-auto max-h-[82vh]">
            <DialogHeader>
              <DialogTitle>Add New Section / Discipline</DialogTitle>
              <DialogDescription>
                Create a new discipline in the MongoDB sections collection.
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Section Name (English) *</Label>
                  <Input
                    type="text"
                    required
                    value={newSectionForm.name}
                    onChange={(e) => setNewSectionForm({ ...newSectionForm, name: e.target.value })}
                    placeholder="e.g. Classical Dance"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Section Name (Kannada) *</Label>
                  <Input
                    type="text"
                    required
                    value={newSectionForm.nameKn}
                    onChange={(e) => setNewSectionForm({ ...newSectionForm, nameKn: e.target.value })}
                    placeholder="e.g. ಶಾಸ್ತ್ರೀಯ ನೃತ್ಯ"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Emoji Icon</Label>
                  <Input
                    type="text"
                    value={newSectionForm.emoji}
                    onChange={(e) => setNewSectionForm({ ...newSectionForm, emoji: e.target.value })}
                    placeholder="e.g. 💃"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Badge / Tag</Label>
                  <Input
                    type="text"
                    value={newSectionForm.badge}
                    onChange={(e) => setNewSectionForm({ ...newSectionForm, badge: e.target.value })}
                    placeholder="e.g. Heritage Lineage"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Tagline (English)</Label>
                <Input
                  type="text"
                  value={newSectionForm.tagline}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, tagline: e.target.value })}
                  placeholder="e.g. Bharatanatyam, contemporary flow and temple movement"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Tagline (Kannada)</Label>
                <Input
                  type="text"
                  value={newSectionForm.taglineKn}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, taglineKn: e.target.value })}
                  placeholder="e.g. ಭರತನಾಟ್ಯ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ದೇವಾಲಯ ನೃತ್ಯ"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreatingSection(false)}>
                Cancel
              </Button>
              <Button type="submit">Save to Collection</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
