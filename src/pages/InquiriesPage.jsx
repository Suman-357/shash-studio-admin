import React, { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { MessageCircle, Phone, Search, X } from "lucide-react";
import { useUpdateInquiryStatusMutation } from "../hooks/useAdminQueries";

const formatPhoneDisplay = (raw) => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "—";
  const last10 = digits.slice(-10);
  if (last10.length === 10) {
    return `+91 ${last10.slice(0, 5)} ${last10.slice(5)}`;
  }
  return raw;
};

const getTelHref = (raw) => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  return `tel:+91${digits.slice(-10)}`;
};

export const InquiriesPage = () => {
  const { inquiries = [], showToast } = useOutletContext();
  const updateStatusMutation = useUpdateInquiryStatusMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [programFilter, setProgramFilter] = useState("all");

  const uniquePrograms = useMemo(() => {
    const set = new Set();
    inquiries.forEach((inq) => {
      if (inq.program && inq.program.trim()) {
        set.add(inq.program.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const qDigits = searchQuery.replace(/\D/g, "");

    return inquiries.filter((inq) => {
      const inqStatus = inq.status || "new";
      const matchesStatus = statusFilter === "all" || inqStatus === statusFilter;
      const matchesProgram = programFilter === "all" || (inq.program || "").trim() === programFilter;

      const phoneRaw = String(inq.whatsapp || "");
      const phoneDigits = phoneRaw.replace(/\D/g, "");
      const matchesSearch =
        !q ||
        (inq.name && inq.name.toLowerCase().includes(q)) ||
        (inq.program && inq.program.toLowerCase().includes(q)) ||
        (inq.message && inq.message.toLowerCase().includes(q)) ||
        phoneRaw.toLowerCase().includes(q) ||
        (qDigits.length > 0 && phoneDigits.includes(qDigits));

      return matchesStatus && matchesProgram && matchesSearch;
    });
  }, [inquiries, searchQuery, statusFilter, programFilter]);

  const counts = useMemo(() => {
    return inquiries.reduce(
      (acc, inq) => {
        const st = inq.status || "new";
        acc.total += 1;
        if (st === "new") acc.new += 1;
        else if (st === "contacted") acc.contacted += 1;
        else if (st === "resolved") acc.resolved += 1;
        return acc;
      },
      { total: 0, new: 0, contacted: 0, resolved: 0 }
    );
  }, [inquiries]);

  const hasActiveFilters = searchQuery.trim() !== "" || statusFilter !== "all" || programFilter !== "all";

  const handleStatusChange = (inq, nextStatus) => {
    updateStatusMutation.mutate(
      { id: inq._id, status: nextStatus },
      {
        onSuccess: () => {
          showToast?.(`Inquiry from ${inq.name} marked as ${nextStatus.toUpperCase()}`);
        },
        onError: (err) => {
          showToast?.(`Error updating status: ${err.message}`);
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-primary">
            Inbound Inquiries &amp; Student Queries
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Direct inquiries from the sanctuary contact form with search, filtering, phone call &amp; 1-click WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="px-3 py-1 text-[12px]">
            Total: {counts.total}
          </Badge>
          <Badge variant="warning" className="px-3 py-1 text-[12px]">
            New: {counts.new}
          </Badge>
          <Badge variant="info" className="px-3 py-1 text-[12px]">
            Contacted: {counts.contacted}
          </Badge>
          <Badge variant="success" className="px-3 py-1 text-[12px]">
            Resolved: {counts.resolved}
          </Badge>
        </div>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          {/* Search */}
          <div className="space-y-1">
            <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
              Search Leads
            </Label>
            <div className="relative">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                placeholder="Name, Phone Number, Message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Filter by Program */}
          <div className="space-y-1">
            <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
              Filter by Program
            </Label>
            <Select value={programFilter} onValueChange={setProgramFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Programs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs ({inquiries.length})</SelectItem>
                {uniquePrograms.map((prog) => (
                  <SelectItem key={prog} value={prog}>
                    {prog}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter by Status */}
          <div className="space-y-1">
            <Label className="block text-[11px] uppercase tracking-wider text-muted-foreground">
              Lead Status
            </Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New ({counts.new})</SelectItem>
                <SelectItem value="contacted">Contacted ({counts.contacted})</SelectItem>
                <SelectItem value="resolved">Resolved ({counts.resolved})</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px] text-muted-foreground pt-1">
          <span>
            Showing <strong className="text-foreground">{filteredInquiries.length}</strong> of{" "}
            <strong className="text-foreground">{inquiries.length}</strong> inquiries
          </span>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setProgramFilter("all");
              }}
              className="h-7 px-2.5 text-[12px]"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Clear Filters
            </Button>
          )}
        </div>
      </Card>

      {/* Inquiries Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Student Name</TableHead>
            <TableHead>Phone Number</TableHead>
            <TableHead>Program of Interest</TableHead>
            <TableHead>Message / Query</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Direct Contact</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredInquiries.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                {inquiries.length === 0
                  ? "No inbound inquiries yet."
                  : "No inquiries match your current filters."}
              </TableCell>
            </TableRow>
          ) : (
            filteredInquiries.map((inq) => {
              const phoneFormatted = formatPhoneDisplay(inq.whatsapp);
              const telHref = getTelHref(inq.whatsapp);
              const waDigits = String(inq.whatsapp || "").replace(/\D/g, "").slice(-10);

              return (
                <TableRow key={inq._id}>
                  <TableCell className="text-[12px] text-muted-foreground whitespace-nowrap">
                    <div>{new Date(inq.createdAt).toLocaleDateString("en-IN")}</div>
                    <div className="text-[11px] opacity-75">
                      {new Date(inq.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </div>
                  </TableCell>
                  <TableCell className="font-bold text-primary whitespace-nowrap">
                    {inq.name}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {telHref ? (
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#1C3325] hover:text-[#0E6848] hover:underline text-[13px]"
                        title="Call student"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#0E6848] shrink-0" />
                        <span>{phoneFormatted}</span>
                      </a>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{inq.program}</Badge>
                  </TableCell>
                  <TableCell className="max-w-[320px]">
                    <p className="text-[13px] leading-relaxed">{inq.message}</p>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={inq.status || "new"}
                      onValueChange={(val) => handleStatusChange(inq, val)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="h-8 w-[126px] text-[12px] font-semibold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Button asChild variant="accent" size="sm" className="rounded-full">
                      <a
                        href={`https://wa.me/91${waDigits}?text=Namaskara%20${encodeURIComponent(inq.name)}%2C%20thank%20you%20for%20contacting%20Shash%20Studios%20Mysuru.`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};
