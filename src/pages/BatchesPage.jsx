import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CustomSelect } from "../components/common/CustomSelect";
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
    endDate: "2026-08-21"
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
          startDate: "2026-08-01",
          endDate: "2026-08-21"
        });
        showToast("New batch slot published to database!");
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
            <span className="material-symbols-outlined text-[18px] text-accent">category</span>
            <span>+ Add Section</span>
          </Button>
          <Button
            onClick={() => setIsCreatingBatch(true)}
            size="lg"
            type="button"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>Add New Batch Slot</span>
          </Button>
        </div>
      </div>

      {/* Dynamic Section Filter Tabs */}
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

      {/* Table Container (shadcn Table) */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Batch Code</TableHead>
            <TableHead>Program &amp; Title</TableHead>
            <TableHead>Current Slot Timing</TableHead>
            <TableHead>Occupancy / Capacity</TableHead>
            <TableHead>Instructor</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches
            .filter((b) => {
              if (sectionFilter === "all") return true;
              const bSec = b.section || b.workshopId?.section || "yoga";
              return bSec === sectionFilter;
            })
            .map((b) => {
              const enrolledCount =
                b.enrolledCount ??
                registrations.filter(
                  (r) =>
                    r.paymentStatus === "completed" &&
                    (r.slot === b.slotTime || r.batchId === b._id)
                ).length;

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
                    <div className="flex items-center gap-1.5 font-bold text-foreground">
                      <span className="material-symbols-outlined text-[16px] text-accent">
                        alarm
                      </span>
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
                        <span className="material-symbols-outlined text-[18px]">group</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setEditingBatch(b)}
                        title="Edit batch settings"
                      >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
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
                        <span className="material-symbols-outlined text-[18px]">update</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
      </Table>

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
                  const roster = registrations.filter(
                    (r) =>
                      r.paymentStatus === "completed" &&
                      (r.slot === viewingBatch.slotTime || r.batchId === viewingBatch._id)
                  );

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
                            <span className="material-symbols-outlined text-[18px] text-[#0E6848]">chat</span>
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
