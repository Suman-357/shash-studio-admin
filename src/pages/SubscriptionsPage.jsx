import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Repeat,
  Search,
  PauseCircle,
  PlayCircle,
  XCircle,
  RefreshCw,
  Receipt,
  IndianRupee,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import {
  useSubscriptionsQuery,
  usePauseSubscriptionMutation,
  useResumeSubscriptionMutation,
  useCancelSubscriptionMutation,
  useSyncSubscriptionMutation
} from "../hooks/useAdminQueries";

const STATUS_BADGE_MAP = {
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  authenticated: "bg-sky-100 text-sky-800 border-sky-200",
  created: "bg-neutral-100 text-neutral-700 border-neutral-200",
  paused: "bg-amber-100 text-amber-800 border-amber-200",
  pending: "bg-orange-100 text-orange-800 border-orange-200",
  halted: "bg-red-100 text-red-800 border-red-200",
  cancelled: "bg-rose-100 text-rose-700 border-rose-200",
  completed: "bg-indigo-100 text-indigo-800 border-indigo-200"
};

const formatDate = (d) => {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return "—";
  }
};

export const SubscriptionsPage = () => {
  const { showToast } = useOutletContext();
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingSub, setViewingSub] = useState(null);
  const [cancellingSub, setCancellingSub] = useState(null);

  const { data, isLoading } = useSubscriptionsQuery({
    ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    ...(searchTerm.trim() ? { search: searchTerm.trim() } : {})
  });

  const subscriptions = data?.subscriptions || [];
  const stats = data?.stats || {
    totalSubscriptions: 0,
    activeCount: 0,
    pausedCount: 0,
    haltedCount: 0,
    cancelledCount: 0,
    mrr: 0,
    totalCollected: 0
  };

  const pauseMutation = usePauseSubscriptionMutation();
  const resumeMutation = useResumeSubscriptionMutation();
  const cancelMutation = useCancelSubscriptionMutation();
  const syncMutation = useSyncSubscriptionMutation();

  const handlePause = (sub) => {
    pauseMutation.mutate(sub._id, {
      onSuccess: () => showToast(`Paused subscription ${sub.subscriptionCode}`),
      onError: (err) => showToast(err.message || "Failed to pause subscription")
    });
  };

  const handleResume = (sub) => {
    resumeMutation.mutate(sub._id, {
      onSuccess: () => showToast(`Resumed subscription ${sub.subscriptionCode}`),
      onError: (err) => showToast(err.message || "Failed to resume subscription")
    });
  };

  const handleSync = (sub) => {
    syncMutation.mutate(sub._id, {
      onSuccess: () => showToast(`Synced ${sub.subscriptionCode} with Razorpay`),
      onError: (err) => showToast(err.message || "Failed to sync subscription")
    });
  };

  const handleConfirmCancel = (cancelAtCycleEnd) => {
    if (!cancellingSub) return;
    cancelMutation.mutate(
      { id: cancellingSub._id, cancelAtCycleEnd },
      {
        onSuccess: () => {
          showToast(
            cancelAtCycleEnd
              ? `${cancellingSub.subscriptionCode} will cancel at cycle end`
              : `${cancellingSub.subscriptionCode} cancelled immediately`
          );
          setCancellingSub(null);
        },
        onError: (err) => showToast(err.message || "Failed to cancel subscription")
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1C3325] flex items-center gap-2.5">
            <Repeat className="h-6 w-6 text-[#C26D38]" />
            Auto-Pay Subscriptions
          </h1>
          <p className="text-[13.5px] text-muted-foreground mt-1">
            Monitor Razorpay UPI Autopay &amp; Card mandates, recurring renewals, and pause/cancel controls.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-[#E2DDD2] bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">
              Active Mandates
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-[#1C3325] mt-2 tabular-nums">
            {stats.activeCount}
          </p>
          <p className="text-[11.5px] text-muted-foreground mt-0.5">
            {stats.pausedCount} paused · {stats.totalSubscriptions} total
          </p>
        </Card>

        <Card className="p-4 border-[#E2DDD2] bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">
              Est. Monthly Recurring (MRR)
            </span>
            <IndianRupee className="h-4 w-4 text-[#1C3325]" />
          </div>
          <p className="text-2xl font-black text-[#1C3325] mt-2 tabular-nums">
            ₹{Number(stats.mrr || 0).toLocaleString("en-IN")}
          </p>
          <p className="text-[11.5px] text-muted-foreground mt-0.5">
            From active recurring plans
          </p>
        </Card>

        <Card className="p-4 border-[#E2DDD2] bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">
              Total Collected
            </span>
            <Receipt className="h-4 w-4 text-[#C26D38]" />
          </div>
          <p className="text-2xl font-black text-[#1C3325] mt-2 tabular-nums">
            ₹{Number(stats.totalCollected || 0).toLocaleString("en-IN")}
          </p>
          <p className="text-[11.5px] text-muted-foreground mt-0.5">
            Across all captured renewals
          </p>
        </Card>

        <Card className="p-4 border-[#E2DDD2] bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">
              Past-Due / Halted
            </span>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </div>
          <p className="text-2xl font-black text-red-600 mt-2 tabular-nums">
            {stats.haltedCount}
          </p>
          <p className="text-[11.5px] text-muted-foreground mt-0.5">
            Needs WhatsApp follow-up
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 border-[#E2DDD2] bg-white">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student, WhatsApp, batch, or SHASH-SUB..."
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="authenticated">Authenticated</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="pending">Pending Retry</SelectItem>
              <SelectItem value="halted">Halted (Failed)</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Subscriptions Table */}
      <Card className="border-[#E2DDD2] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#FAF8F4]">
                <TableHead>Student</TableHead>
                <TableHead>Batch / Program</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Cycles</TableHead>
                <TableHead>Next Debit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    Loading subscriptions...
                  </TableCell>
                </TableRow>
              ) : subscriptions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    No subscriptions found yet. Enable subscription billing on any Batch or Special Event to start accepting Auto-Pay mandates.
                  </TableCell>
                </TableRow>
              ) : (
                subscriptions.map((sub) => (
                  <TableRow key={sub._id}>
                    <TableCell>
                      <div className="font-bold text-[#1C3325]">{sub.fullName}</div>
                      <div className="text-[11.5px] text-muted-foreground">
                        +91 {sub.whatsapp} · <span className="font-mono">{sub.subscriptionCode}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-[13px] text-[#1C3325] max-w-[240px] truncate">
                        {sub.itemTitle}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{sub.slot || sub.targetType}</div>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-[#1C3325] tabular-nums">₹{sub.amount}</span>
                      <span className="text-[11.5px] text-muted-foreground">
                        /{sub.period === "weekly" ? "wk" : sub.period === "yearly" ? "yr" : "mo"}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-[12.5px]">
                      {sub.paidCount || 0} / {sub.totalCycles || 12}
                    </TableCell>
                    <TableCell className="text-[12.5px]">{formatDate(sub.nextChargeAt)}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`capitalize text-[11px] font-bold ${
                          STATUS_BADGE_MAP[sub.status] || ""
                        }`}
                      >
                        {sub.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setViewingSub(sub)}
                          title="View billing history"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSync(sub)}
                          disabled={syncMutation.isPending}
                          title="Sync with Razorpay"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>

                        {sub.status === "active" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePause(sub)}
                            disabled={pauseMutation.isPending}
                            title="Pause subscription"
                          >
                            <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                          </Button>
                        )}

                        {sub.status === "paused" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResume(sub)}
                            disabled={resumeMutation.isPending}
                            title="Resume subscription"
                          >
                            <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                          </Button>
                        )}

                        {!["cancelled", "completed"].includes(sub.status) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancellingSub(sub)}
                            title="Cancel subscription"
                          >
                            <XCircle className="h-3.5 w-3.5 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Billing History Modal */}
      <Dialog open={Boolean(viewingSub)} onOpenChange={(open) => !open && setViewingSub(null)}>
        <DialogContent className="max-w-lg">
          {viewingSub && (
            <>
              <DialogHeader>
                <DialogTitle>Subscription Ledger — {viewingSub.subscriptionCode}</DialogTitle>
                <DialogDescription>
                  {viewingSub.fullName} · {viewingSub.itemTitle} ({viewingSub.razorpaySubscriptionId})
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-3 text-[12.5px] bg-[#FAF8F4] p-3.5 rounded-xl border border-[#E2DDD2]">
                  <div>
                    <span className="text-muted-foreground block">Plan Rate</span>
                    <span className="font-bold text-[#1C3325]">
                      ₹{viewingSub.amount} / {viewingSub.period}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Cycles Paid</span>
                    <span className="font-bold text-[#1C3325]">
                      {viewingSub.paidCount} of {viewingSub.totalCycles}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Current Period End</span>
                    <span className="font-semibold">{formatDate(viewingSub.currentEnd)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Next Charge Date</span>
                    <span className="font-semibold">{formatDate(viewingSub.nextChargeAt)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[12.5px] font-bold text-[#1C3325]">Captured Payments</h4>
                  {Array.isArray(viewingSub.billingHistory) && viewingSub.billingHistory.length > 0 ? (
                    <div className="divide-y divide-neutral-100 border rounded-xl overflow-hidden">
                      {viewingSub.billingHistory.map((item, i) => (
                        <div
                          key={`${item.razorpayPaymentId}-${i}`}
                          className="flex items-center justify-between px-3.5 py-2.5 text-[12.5px] bg-white"
                        >
                          <div>
                            <div className="font-mono text-[11.5px] font-semibold text-[#1C3325]">
                              {item.razorpayPaymentId}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {formatDate(item.paidAt)} {item.method ? `· ${item.method.toUpperCase()}` : ""}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-emerald-700">₹{item.amount}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12.5px] text-muted-foreground">
                      No captured renewal payments logged yet.
                    </p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewingSub(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Subscription Confirmation Modal */}
      <Dialog open={Boolean(cancellingSub)} onOpenChange={(open) => !open && setCancellingSub(null)}>
        <DialogContent className="max-w-md">
          {cancellingSub && (
            <>
              <DialogHeader>
                <DialogTitle>Cancel Subscription?</DialogTitle>
                <DialogDescription>
                  Choose how to cancel <strong>{cancellingSub.fullName}</strong>&apos;s subscription (
                  {cancellingSub.subscriptionCode}) on Razorpay.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2.5 py-2">
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  disabled={cancelMutation.isPending}
                  onClick={() => handleConfirmCancel(true)}
                >
                  Cancel at end of current billing cycle (recommended)
                </Button>
                <Button
                  className="w-full justify-start bg-red-600 hover:bg-red-700 text-white"
                  disabled={cancelMutation.isPending}
                  onClick={() => handleConfirmCancel(false)}
                >
                  Cancel immediately (stops all future debits now)
                </Button>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setCancellingSub(null)}>
                  Keep Active
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
