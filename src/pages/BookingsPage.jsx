import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  MessageCircle,
  ArrowLeftRight,
  X,
  Calendar,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  Clock3,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Users,
  IndianRupee,
  TrendingUp
} from "lucide-react";
import { CustomSelect } from "../components/common/CustomSelect";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

const DATE_PRESETS = [
  { key: "all", label: "All Time" },
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "last30", label: "Last 30 Days" },
  { key: "custom", label: "Custom Range" }
];

const PAGE_SIZE_OPTIONS = [10, 25, 50];

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const getInitials = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "S";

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
  const [datePreset, setDatePreset] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("completed"); // completed | abandoned | all
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [reschedulingStudent, setReschedulingStudent] = useState(null);
  const [rescheduleStudentForm, setRescheduleStudentForm] = useState({
    newSlotTime: "6:30 AM – 7:30 AM IST",
    reason: "Student requested alternative morning slot"
  });

  // Date bounds
  const { activeFromDate, activeToDate } = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (datePreset === "today") return { activeFromDate: startOfToday, activeToDate: endOfToday };
    if (datePreset === "week") {
      const day = now.getDay();
      const diffToMonday = day === 0 ? 6 : day - 1;
      const startOfWeek = new Date(startOfToday);
      startOfWeek.setDate(startOfToday.getDate() - diffToMonday);
      return { activeFromDate: startOfWeek, activeToDate: endOfToday };
    }
    if (datePreset === "month") {
      return {
        activeFromDate: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
        activeToDate: endOfToday
      };
    }
    if (datePreset === "last30") {
      const start30 = new Date(startOfToday);
      start30.setDate(startOfToday.getDate() - 29);
      return { activeFromDate: start30, activeToDate: endOfToday };
    }
    if (datePreset === "custom") {
      return {
        activeFromDate: dateFrom ? new Date(`${dateFrom}T00:00:00`) : null,
        activeToDate: dateTo ? new Date(`${dateTo}T23:59:59.999`) : null
      };
    }
    return { activeFromDate: null, activeToDate: null };
  }, [datePreset, dateFrom, dateTo]);

  // Batch options
  const batchOptions = useMemo(() => {
    const map = new Map();
    specialEvents.forEach((ev) => {
      const key = ev.slug || ev._id;
      if (key && !map.has(key)) map.set(key, { value: key, label: ev.title, emoji: "✨" });
    });
    batches.forEach((b) => {
      const key = b.workshopId?.slug || b._id;
      const title = b.workshopId?.title || b.title;
      if (key && !map.has(key)) map.set(key, { value: key, label: title, emoji: "🧘" });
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
    return [{ value: "all", label: "All Batches & Events", emoji: "📋" }, ...Array.from(map.values())];
  }, [specialEvents, batches, registrations]);

  // Base filtered (before payment tab, so tab counts stay accurate!)
  const baseFiltered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const qDigits = searchQuery.replace(/\D/g, "");

    return registrations
      .filter((r) => {
        const matchesBatch =
          batchFilter === "all" ||
          r.workshopId === batchFilter ||
          String(r.batchId || "") === batchFilter ||
          r.workshopTitle === batchFilter;

        let matchesDate = true;
        if (activeFromDate || activeToDate) {
          const regDate = r.createdAt ? new Date(r.createdAt) : null;
          if (!regDate || Number.isNaN(regDate.getTime())) matchesDate = false;
          else {
            if (activeFromDate && regDate < activeFromDate) matchesDate = false;
            if (activeToDate && regDate > activeToDate) matchesDate = false;
          }
        }

        const phoneDigits = String(r.whatsapp || "").replace(/\D/g, "");
        const matchesSearch =
          !q ||
          (r.fullName && r.fullName.toLowerCase().includes(q)) ||
          (r.bookingId && r.bookingId.toLowerCase().includes(q)) ||
          (r.email && r.email.toLowerCase().includes(q)) ||
          (qDigits.length > 0 && phoneDigits.includes(qDigits));

        return matchesBatch && matchesDate && matchesSearch;
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [registrations, batchFilter, activeFromDate, activeToDate, searchQuery]);

  const paidInBase = useMemo(
    () => baseFiltered.filter((r) => r.paymentStatus === "completed"),
    [baseFiltered]
  );

  // Deduplicated Abandoned Checkouts:
  // 1) Exclude anyone who already completed payment for the same batch
  // 2) Collapse multiple retries by the same phone + batch into their latest attempt (with attemptCount)
  const abandonedInBase = useMemo(() => {
    const paidPhoneBatchSet = new Set(
      registrations
        .filter((r) => r.paymentStatus === "completed")
        .map((r) => `${String(r.whatsapp || "").replace(/\D/g, "").slice(-10)}::${r.workshopId || r.workshopTitle || ""}`)
    );

    const byPhoneBatch = new Map();
    for (const r of baseFiltered) {
      if (r.paymentStatus === "completed") continue;
      const phone10 = String(r.whatsapp || "").replace(/\D/g, "").slice(-10);
      const key = `${phone10 || r._id}::${r.workshopId || r.workshopTitle || ""}`;
      if (phone10 && paidPhoneBatchSet.has(key)) continue;

      if (!byPhoneBatch.has(key)) {
        byPhoneBatch.set(key, { ...r, _attemptCount: 1 });
      } else {
        const existing = byPhoneBatch.get(key);
        existing._attemptCount += 1;
      }
    }
    return Array.from(byPhoneBatch.values());
  }, [baseFiltered, registrations]);

  const filteredRegistrations = useMemo(() => {
    if (paymentFilter === "completed") return paidInBase;
    if (paymentFilter === "abandoned") return abandonedInBase;
    return baseFiltered;
  }, [paymentFilter, baseFiltered, paidInBase, abandonedInBase]);

  const paidRevenueTotal = useMemo(
    () => paidInBase.reduce((sum, r) => sum + (r.amount || 0), 0),
    [paidInBase]
  );

  const conversionRate = useMemo(() => {
    const denom = paidInBase.length + abandonedInBase.length;
    return denom > 0 ? Math.round((paidInBase.length / denom) * 100) : 0;
  }, [paidInBase.length, abandonedInBase.length]);

  useEffect(() => {
    setPage(1);
  }, [batchFilter, datePreset, dateFrom, dateTo, searchQuery, paymentFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredRegistrations.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pagedRegistrations = filteredRegistrations.slice(pageStart, pageStart + pageSize);

  const activeFilterCount = (batchFilter !== "all" ? 1 : 0) + (datePreset !== "all" ? 1 : 0);

  const selectedBatchLabel =
    batchOptions.find((o) => o.value === batchFilter)?.label || batchFilter;

  const dateRangeLabel =
    datePreset === "custom"
      ? dateFrom || dateTo
        ? `${dateFrom ? formatDate(dateFrom) : "Start"} – ${dateTo ? formatDate(dateTo) : "Today"}`
        : "Custom Range"
      : DATE_PRESETS.find((p) => p.key === datePreset)?.label || "All Time";

  const clearAllFilters = () => {
    setSearchQuery("");
    setBatchFilter("all");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
    setPaymentFilter("completed");
  };

  const handleTogglePayment = (reg) => {
    const nextStatus = reg.paymentStatus === "completed" ? "pending" : "completed";
    togglePaymentMutation.mutate(
      { bookingId: reg.bookingId, status: nextStatus },
      {
        onSuccess: () => {
          showToast(`Payment marked as ${nextStatus.toUpperCase()} for ${reg.bookingId}`);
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
          showToast(`${reschedulingStudent.fullName} moved to "${rescheduleStudentForm.newSlotTime}".`);
        }
      }
    );
  };

  return (
    <div className="space-y-4">
      {/* ===== Page Header ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1C3325] tracking-tight">
            Student Rosters
          </h2>
          <p className="text-[12.5px] text-[#5C665F]">
            Track registrations, payment status, and student slots
          </p>
        </div>
      </div>

      {/* ===== Balanced Summary Cards (Medium size: clean, scannable, not bulky) ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: "Paid Students",
            value: paidInBase.length,
            icon: CheckCircle2,
            iconBg: "bg-[#E3F5EE] text-[#0E6848]",
            valueColor: "text-[#0E6848]"
          },
          {
            label: "Paid Revenue",
            value: `₹${paidRevenueTotal.toLocaleString("en-IN")}`,
            icon: IndianRupee,
            iconBg: "bg-[#FDEBDD] text-[#C26D38]",
            valueColor: "text-[#1C3325]"
          },
          {
            label: "Pending / Failed",
            value: abandonedInBase.length,
            icon: Clock3,
            iconBg: "bg-[#FEF3D6] text-[#945B09]",
            valueColor: "text-[#945B09]"
          },
          {
            label: "Conversion Rate",
            value: `${conversionRate}%`,
            icon: TrendingUp,
            iconBg: "bg-[#EDE8DE] text-[#1C3325]",
            valueColor: "text-[#1C3325]"
          }
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-3.5 rounded-2xl border border-[#E2DDD2] bg-white px-4 py-3.5 shadow-2xs"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}>
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C665F] truncate">
                  {stat.label}
                </p>
                <p className={`font-serif text-xl font-bold tabular-nums leading-tight mt-0.5 ${stat.valueColor}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ===== Unified Table Surface (Tabs + Search + Filter Button + Table + Pagination) ===== */}
      <div className="rounded-2xl border border-[#E2DDD2] bg-white shadow-2xs overflow-hidden">
        {/* Top Toolbar (Shopify Orders / Stripe Payments style) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 py-3 border-b border-[#EFEBE3]">
          {/* Left: Status Tabs */}
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#F3F0E8] p-1 self-start">
            {[
              { key: "completed", label: "Paid Students", count: paidInBase.length },
              { key: "abandoned", label: "Pending / Failed", count: abandonedInBase.length },
              { key: "all", label: "All Records", count: baseFiltered.length }
            ].map((tab) => {
              const active = paymentFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setPaymentFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#1C3325] shadow-2xs"
                      : "text-[#5C665F] hover:text-[#1C3325]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] tabular-nums px-1.5 py-0.2 rounded-full ${
                      active ? "bg-[#EDE8DE] text-[#1C3325]" : "text-[#8A928C]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Search + Filters Popover Trigger */}
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="h-4 w-4 text-[#5C665F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                placeholder="Search student, phone, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 rounded-xl bg-[#FAF8F4] border-[#E2DDD2] text-[13px] focus-visible:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C665F] hover:text-[#1C3325] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Button
              type="button"
              variant={activeFilterCount > 0 ? "default" : "outline"}
              size="sm"
              onClick={() => setIsFilterOpen(true)}
              className="h-9 rounded-xl px-3.5 gap-1.5 shrink-0 text-[12.5px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-white/20 px-1 text-[10.5px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Active Filter Chips (Only shown when Batch or Date filter is active) */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-[#FAF8F4] border-b border-[#EFEBE3] text-[12px]">
            {batchFilter !== "all" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E2DDD2] px-3 py-1 text-[#1C3325] font-medium">
                <span className="text-[#5C665F]">Batch:</span>
                <strong>{selectedBatchLabel}</strong>
                <button
                  type="button"
                  onClick={() => setBatchFilter("all")}
                  className="text-[#5C665F] hover:text-[#1C3325] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {datePreset !== "all" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E2DDD2] px-3 py-1 text-[#1C3325] font-medium">
                <Calendar className="h-3 w-3 text-[#C26D38]" />
                <strong>{dateRangeLabel}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setDatePreset("all");
                    setDateFrom("");
                    setDateTo("");
                  }}
                  className="text-[#5C665F] hover:text-[#1C3325] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[#5C665F] hover:text-[#B42318] font-medium underline-offset-2 hover:underline ml-1 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Spacious, Properly Aligned Data Table */}
        <div className="overflow-x-auto">
          <Table className="border-0 rounded-none shadow-none min-w-[920px]">
            <TableHeader>
              <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
                <TableHead className="py-3 pl-5 text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Student
                </TableHead>
                <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Contact
                </TableHead>
                <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Batch &amp; Slot
                </TableHead>
                <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Booked On
                </TableHead>
                <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Amount
                </TableHead>
                <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Status
                </TableHead>
                <TableHead className="py-3 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5C665F]">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {pagedRegistrations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F0E8] text-[#5C665F]">
                        <Inbox className="h-5 w-5" />
                      </span>
                      <p className="mt-3 font-semibold text-[#1C3325] text-[14px]">No bookings found</p>
                      <p className="text-[12.5px] text-[#5C665F] mt-0.5">
                        Try clearing your filters or searching with a different keyword.
                      </p>
                      {(activeFilterCount > 0 || searchQuery || paymentFilter !== "all") && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={clearAllFilters}
                          className="mt-3 rounded-full"
                        >
                          Reset filters
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pagedRegistrations.map((reg) => {
                  const phone10 = String(reg.whatsapp || "").replace(/\D/g, "").slice(-10);
                  const isPaid = reg.paymentStatus === "completed";
                  const isSpecial = reg.registrationType === "special_event";
                  const directLink = isSpecial
                    ? `https://sushiidays.com/?event=${encodeURIComponent(reg.workshopId || "")}`
                    : `https://sushiidays.com/?batch=${encodeURIComponent(reg.workshopId || "")}`;
                  const waMessage = isPaid
                    ? `Namaskara ${reg.fullName}, greetings from SHASH Studios Mysuru.`
                    : `Namaskara ${reg.fullName}, we noticed your registration for ${reg.workshopTitle || "SHASH Studios"} wasn't completed. Let us know if you faced any payment issue or need help joining! You can complete it here: ${directLink}`;
                  const waHref = `https://wa.me/91${phone10}?text=${encodeURIComponent(waMessage)}`;

                  return (
                    <TableRow
                      key={reg._id || reg.bookingId}
                      className="hover:bg-[#FCFBF8] transition-colors"
                    >
                      {/* Student */}
                      <TableCell className="py-3.5 pl-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDE8DE] text-[#1C3325] font-bold text-[12px]">
                            {getInitials(reg.fullName)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[13.5px] text-[#1C3325] leading-snug">
                              {reg.fullName}
                            </p>
                            <p className="font-mono text-[11px] text-[#5C665F] mt-0.5">
                              {reg.bookingId}
                              {reg._attemptCount > 1 && (
                                <span className="ml-1.5 font-sans text-[10.5px] font-semibold text-[#945B09]">
                                  ({reg._attemptCount} attempts)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Contact */}
                      <TableCell className="py-3.5">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0E6848] hover:underline whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                          +91 {phone10.slice(0, 5)} {phone10.slice(5)}
                        </a>
                        {reg.email && (
                          <p className="text-[12px] text-[#5C665F] mt-0.5 max-w-[220px] truncate">
                            {reg.email}
                          </p>
                        )}
                      </TableCell>

                      {/* Batch & Slot */}
                      <TableCell className="py-3.5 max-w-[260px]">
                        <div className="flex items-center gap-1.5">
                          {isSpecial && <Sparkles className="h-3.5 w-3.5 text-[#C26D38] shrink-0" />}
                          <p className="text-[13px] font-semibold text-[#1C3325] truncate">
                            {reg.workshopTitle || "—"}
                          </p>
                        </div>
                        <p className="text-[12px] text-[#5C665F] mt-0.5 truncate">{reg.slot}</p>
                      </TableCell>

                      {/* Booked On */}
                      <TableCell className="py-3.5 whitespace-nowrap text-[12.5px] text-[#5C665F]">
                        {formatDate(reg.createdAt)}
                      </TableCell>

                      {/* Amount */}
                      <TableCell className="py-3.5 whitespace-nowrap">
                        <span className="font-serif text-[15px] font-bold text-[#1C3325] tabular-nums">
                          ₹{Number(reg.amount || 0).toLocaleString("en-IN")}
                        </span>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleTogglePayment(reg)}
                          title="Click to toggle payment status"
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide border transition-colors cursor-pointer ${
                            isPaid
                              ? "bg-[#E3F5EE] text-[#0E6848] border-[#0E6848]/15 hover:bg-[#D3EFE3]"
                              : "bg-[#FEF3D6] text-[#945B09] border-[#945B09]/15 hover:bg-[#FCEAB9]"
                          }`}
                        >
                          {isPaid ? <CheckCircle2 className="h-3 w-3" /> : <Clock3 className="h-3 w-3" />}
                          {isPaid ? "Paid" : "Pending"}
                        </button>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-3.5 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {!isPaid ? (
                            <Button
                              asChild
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-full border-[#0E6848]/30 text-[#0E6848] hover:bg-[#E3F5EE] px-3 gap-1.5 text-[11.5px] font-semibold"
                              title="Send WhatsApp payment recovery message"
                            >
                              <a href={waHref} target="_blank" rel="noreferrer">
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>Follow Up</span>
                              </a>
                            </Button>
                          ) : (
                            <Button
                              asChild
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-8 w-8 rounded-full border-[#E2DDD2]"
                              title="WhatsApp student"
                            >
                              <a href={waHref} target="_blank" rel="noreferrer">
                                <MessageCircle className="h-3.5 w-3.5 text-[#0E6848]" />
                              </a>
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full border-[#E2DDD2]"
                            title="Change slot"
                            onClick={() => {
                              setReschedulingStudent(reg);
                              setRescheduleStudentForm({
                                newSlotTime: reg.slot,
                                reason: "Student requested slot change"
                              });
                            }}
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        {filteredRegistrations.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-t border-[#EFEBE3] bg-[#FAF8F4]">
            <div className="flex items-center gap-2 text-[12.5px] text-[#5C665F]">
              <span>Rows</span>
              <div className="inline-flex items-center rounded-full bg-white border border-[#E2DDD2] p-0.5">
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPageSize(size)}
                    className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                      pageSize === size ? "bg-[#1C3325] text-white" : "text-[#4A554E] hover:text-[#1C3325]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <span className="hidden sm:inline">
                · Showing{" "}
                <strong className="text-[#1C3325] tabular-nums">
                  {pageStart + 1}–{Math.min(pageStart + pageSize, filteredRegistrations.length)}
                </strong>{" "}
                of <span className="tabular-nums">{filteredRegistrations.length}</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 rounded-full px-3 text-[12px] bg-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <span className="px-2 text-[12.5px] text-[#5C665F] tabular-nums">
                Page <strong className="text-[#1C3325]">{safePage}</strong> / {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 rounded-full px-3 text-[12px] bg-white"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ===== Clean Filters Modal (Radix Dialog) ===== */}
      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Filter Student Rosters</DialogTitle>
            <DialogDescription>
              Narrow bookings by batch or registration date range.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-5">
            {/* Batch */}
            <div className="space-y-1.5">
              <Label className="text-[12px] font-semibold text-[#1C3325]">Batch or Special Event</Label>
              <CustomSelect
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                options={batchOptions}
              />
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <Label className="text-[12px] font-semibold text-[#1C3325]">Registration Date</Label>
              <div className="grid grid-cols-3 gap-2">
                {DATE_PRESETS.map((preset) => {
                  const active = datePreset === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setDatePreset(preset.key)}
                      className={`px-3 py-2 rounded-xl text-[12px] font-semibold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#1C3325] text-white border-[#1C3325]"
                          : "bg-white text-[#4A554E] border-[#E2DDD2] hover:border-[#1C3325]/40"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {datePreset === "custom" && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-[#5C665F]">From Date</Label>
                    <Input
                      type="date"
                      value={dateFrom}
                      max={dateTo || undefined}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="h-9 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-[#5C665F]">To Date</Label>
                    <Input
                      type="date"
                      value={dateTo}
                      min={dateFrom || undefined}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="h-9 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex items-center justify-between sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setBatchFilter("all");
                setDatePreset("all");
                setDateFrom("");
                setDateTo("");
              }}
            >
              Clear filters
            </Button>
            <Button type="button" onClick={() => setIsFilterOpen(false)}>
              Show {filteredRegistrations.length} results
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Change Slot Modal ===== */}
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
                  <strong>{reschedulingStudent.fullName}</strong> · {reschedulingStudent.bookingId}
                  <br />
                  Current slot: {reschedulingStudent.slot}
                </DialogDescription>
              </DialogHeader>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <Label>New Time Slot *</Label>
                  <CustomSelect
                    value={rescheduleStudentForm.newSlotTime}
                    onChange={(e) =>
                      setRescheduleStudentForm({ ...rescheduleStudentForm, newSlotTime: e.target.value })
                    }
                    options={Array.from(
                      new Set(
                        [...batches.map((b) => b.slotTime), reschedulingStudent.slot].filter(Boolean)
                      )
                    ).map((slot) => ({
                      value: slot,
                      label: slot,
                      emoji: String(slot).includes("AM") ? "🌅" : "🌙"
                    }))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Reason for Change *</Label>
                  <Input
                    type="text"
                    required
                    value={rescheduleStudentForm.reason}
                    onChange={(e) =>
                      setRescheduleStudentForm({ ...rescheduleStudentForm, reason: e.target.value })
                    }
                    placeholder="e.g. Student requested a later batch due to office shift"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setReschedulingStudent(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Slot</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BookingsPage;
