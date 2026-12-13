import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { MessageCircle, CheckSquare, Square, ArrowLeftRight } from "lucide-react";
import { CustomSelect } from "../components/common/CustomSelect";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

export const BookingsPage = () => {
  const {
    batches = [],
    specialEvents = [],
    registrations = [],
    rescheduleStudentMutation,
    togglePaymentMutation,
    showToast
  } = useOutletContext();

  const [batchFilter, setBatchFilter] = useState("all");
  const [slotFilter, setSlotFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [reschedulingStudent, setReschedulingStudent] = useState(null);
  const [rescheduleStudentForm, setRescheduleStudentForm] = useState({
    newSlotTime: "6:30 AM – 7:30 AM IST",
    reason: "Student requested alternative morning slot"
  });

  const batchOptions = (() => {
    const map = new Map();
    specialEvents.forEach((ev) => {
      const key = ev.slug || ev._id;
      if (key && !map.has(key)) {
        map.set(key, { value: key, label: ev.title, emoji: "✨" });
      }
    });
    batches.forEach((b) => {
      const slug = b.workshopId?.slug;
      const title = b.workshopId?.title || b.title;
      const key = slug || b._id;
      if (key && !map.has(key)) {
        map.set(key, { value: key, label: title, emoji: "🧘" });
      }
    });
    registrations.forEach((r) => {
      const key = r.workshopId || r.workshopTitle;
      const title = r.workshopTitle || r.workshopId;
      if (key && !map.has(key)) {
        map.set(key, {
          value: key,
          label: title,
          emoji: r.registrationType === "special_event" ? "✨" : "🧘"
        });
      }
    });
    return [
      { value: "all", label: "All Batches & Events", emoji: "📋" },
      ...Array.from(map.values())
    ];
  })();

  const uniqueSlots = Array.from(
    new Set([
      ...batches.map((b) => b.slotTime),
      ...registrations.map((r) => r.slot)
    ].filter(Boolean))
  );
  const slotOptions = [
    { value: "all", label: "All Daily Time Slots", emoji: "🗓️" },
    ...uniqueSlots.map((slot) => ({
      value: slot,
      label: slot,
      emoji: slot.includes("AM") ? "🌅" : "🌙"
    }))
  ];

  const filteredRegistrations = registrations.filter((r) => {
    const matchesBatch =
      batchFilter === "all" ||
      r.workshopId === batchFilter ||
      String(r.batchId || "") === batchFilter ||
      r.workshopTitle === batchFilter;
    const rSlot = r.slot || "";
    const matchesSlot = slotFilter === "all" || rSlot.includes(slotFilter);
    const matchesPayment = paymentFilter === "all" || r.paymentStatus === paymentFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (r.fullName && r.fullName.toLowerCase().includes(q)) ||
      (r.bookingId && r.bookingId.toLowerCase().includes(q)) ||
      (r.whatsapp && r.whatsapp.includes(q)) ||
      (r.email && r.email.toLowerCase().includes(q));
    return matchesBatch && matchesSlot && matchesPayment && matchesSearch;
  });

  const handleTogglePayment = (reg) => {
    const nextStatus = reg.paymentStatus === "completed" ? "pending" : "completed";
    togglePaymentMutation.mutate(
      { bookingId: reg.bookingId, status: nextStatus },
      {
        onSuccess: () => {
          showToast(`Payment status updated to "${nextStatus.toUpperCase()}" for ${reg.bookingId}`);
        }
      }
    );
  };

  const handleExecuteStudentReschedule = (e) => {
    e.preventDefault();
    if (!reschedulingStudent || !rescheduleStudentForm.newSlotTime) return;
    rescheduleStudentMutation.mutate(
      { bookingId: reschedulingStudent.bookingId, payload: rescheduleStudentForm },
      {
        onSuccess: () => {
          setReschedulingStudent(null);
          showToast(`Student ${reschedulingStudent.fullName} moved to "${rescheduleStudentForm.newSlotTime}".`);
        }
      }
    );
  };

  const paidFiltered = filteredRegistrations.filter((r) => r.paymentStatus === "completed");
  const pendingFiltered = filteredRegistrations.filter((r) => r.paymentStatus !== "completed");
  const paidRevenueTotal = paidFiltered.reduce((sum, r) => sum + (r.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C3325]">
            Student Bookings & Enrollment Roster
          </h2>
          <p className="text-[13px] text-[#5C665F]">
            Search by student, check who booked which slot, view original vs rescheduled timing, and manage WhatsApp communication.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success" className="px-3 py-1.5 text-[12px]">
            Paid Revenue: ₹{paidRevenueTotal.toLocaleString("en-IN")} ({paidFiltered.length} Paid)
          </Badge>
          <Badge variant="warning" className="px-3 py-1.5 text-[12px]">
            Pending: {pendingFiltered.length} (Excluded from Revenue)
          </Badge>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
        {/* Search */}
        <div className="space-y-1">
          <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
            Search Students
          </Label>
          <Input
            type="text"
            placeholder="Name, Phone, Email, Booking ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter by Batch / Special Event */}
        <div className="space-y-1">
          <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
            Filter by Batch
          </Label>
          <CustomSelect
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            options={batchOptions}
          />
        </div>

        {/* Filter by Slot */}
        <div className="space-y-1">
          <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
            Filter by Time Slot
          </Label>
          <CustomSelect
            value={slotFilter}
            onChange={(e) => setSlotFilter(e.target.value)}
            options={slotOptions}
          />
        </div>

        {/* Filter by Payment */}
        <div className="space-y-1">
          <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
            Payment Status
          </Label>
          <CustomSelect
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            options={[
              { value: "all", label: "All Payment Statuses", emoji: "💳" },
              { value: "completed", label: "Completed (Paid)", emoji: "✅" },
              { value: "pending", label: "Pending Verification", emoji: "⏳" }
            ]}
          />
        </div>
      </Card>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Booking ID</TableHead>
            <TableHead>Student Details</TableHead>
            <TableHead>WhatsApp &amp; Contact</TableHead>
            <TableHead>Active Slot</TableHead>
            <TableHead>Timing History</TableHead>
            <TableHead>Amount &amp; Pay</TableHead>
            <TableHead>Consent Audit</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRegistrations.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                No bookings matching current filters.
              </TableCell>
            </TableRow>
          ) : (
            filteredRegistrations.map((reg) => (
              <TableRow key={reg._id || reg.bookingId}>
                <TableCell>
                  <Badge variant="secondary" className="font-mono">
                    {reg.bookingId}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="font-bold text-primary">{reg.fullName}</div>
                  <div className="flex gap-1 mt-1">
                    <Badge variant="secondary" className="text-[10px]">
                      {reg.healthNotes || "beginner"}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px]">
                      {reg.languagePref || "both"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <a
                    href={`https://wa.me/91${String(reg.whatsapp || "").replace(/\D/g, "").slice(-10)}?text=Namaskara%20${encodeURIComponent(reg.fullName)}%2C%20greetings%20from%20Shash%20Studios%20Mysuru.`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0E6848] text-[12.5px] hover:underline"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    +91 {String(reg.whatsapp || "").slice(-10)}
                  </a>
                  <div className="text-[11px] text-muted-foreground">{reg.email}</div>
                </TableCell>
                <TableCell>
                  <div className="font-bold text-[13px]">{reg.slot}</div>
                  <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span className="text-[11px] text-muted-foreground">{reg.workshopTitle}</span>
                    {reg.registrationType === "special_event" && (
                      <Badge variant="warning" className="text-[9.5px] uppercase tracking-wide px-1.5 py-0">
                        ✦ Special Event
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {reg.rescheduleHistory && reg.rescheduleHistory.length > 0 ? (
                    <div className="text-[11.5px]">
                      <Badge variant="warning" className="text-[10px]">
                        Rescheduled
                      </Badge>
                      <div className="text-muted-foreground mt-0.5 text-[11px]">
                        Was: {reg.rescheduleHistory[0].fromSlotTime}
                      </div>
                    </div>
                  ) : (
                    <span className="text-[11.5px] text-muted-foreground">Original Slot</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="font-bold">₹{reg.amount}</div>
                  <button
                    type="button"
                    onClick={() => handleTogglePayment(reg)}
                    className="mt-1 cursor-pointer"
                    title="Click to toggle payment status"
                  >
                    <Badge variant={reg.paymentStatus === "completed" ? "success" : "warning"}>
                      {reg.paymentStatus.toUpperCase()}
                    </Badge>
                  </button>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-[11.5px]">
                    {reg.consentGiven ? (
                      <CheckSquare className="h-4 w-4 text-[#0E6848] shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-[#B42318] shrink-0" />
                    )}
                    <span>{reg.consentGiven ? "Granted" : "Pending"}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(reg.consentTimestamp || reg.createdAt).toLocaleDateString()}
                  </div>
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => {
                      setReschedulingStudent(reg);
                      setRescheduleStudentForm({
                        newSlotTime: reg.slot,
                        reason: "Student requested slot change"
                      });
                    }}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Change Slot</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* RESCHEDULE INDIVIDUAL STUDENT MODAL (Radix Dialog) */}
      <Dialog
        open={Boolean(reschedulingStudent)}
        onOpenChange={(open) => !open && setReschedulingStudent(null)}
      >
        <DialogContent className="max-w-lg">
          {reschedulingStudent && (
            <form onSubmit={handleExecuteStudentReschedule}>
              <DialogHeader>
                <DialogTitle>Move Student to Another Slot</DialogTitle>
                <DialogDescription>
                  Student: <strong>{reschedulingStudent.fullName}</strong> ({reschedulingStudent.bookingId})
                </DialogDescription>
              </DialogHeader>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <Label>Select New Time Slot *</Label>
                  <CustomSelect
                    value={rescheduleStudentForm.newSlotTime}
                    onChange={(e) =>
                      setRescheduleStudentForm({ ...rescheduleStudentForm, newSlotTime: e.target.value })
                    }
                    options={[
                      { value: "5:30 AM – 6:30 AM IST", label: "5:30 AM – 6:30 AM IST (Morning 1)", emoji: "🌅" },
                      { value: "6:30 AM – 7:30 AM IST", label: "6:30 AM – 7:30 AM IST (Morning 2)", emoji: "☀️" },
                      { value: "11:30 AM – 12:30 PM IST", label: "11:30 AM – 12:30 PM IST (Ladies Batch)", emoji: "🌸" },
                      { value: "9:30 PM – 10:00 PM IST", label: "9:30 PM – 10:00 PM IST (Sushii Nights)", emoji: "🌙" }
                    ]}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Reason for Slot Transfer *</Label>
                  <Input
                    type="text"
                    required
                    value={rescheduleStudentForm.reason}
                    onChange={(e) =>
                      setRescheduleStudentForm({ ...rescheduleStudentForm, reason: e.target.value })
                    }
                    placeholder="e.g. Student requested later batch due to office shift"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReschedulingStudent(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Student Slot</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingsPage;
