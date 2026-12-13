import React from "react";
import { RefreshCw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

export const DEFAULT_SUBSCRIPTION_CONFIG = {
  price: 0,
  period: "monthly",
  interval: 1,
  totalCycles: 12,
  label: "Monthly Auto-Pay",
  labelKn: "ಮಾಸಿಕ ಚಂದಾದಾರಿಕೆ",
  razorpayPlanId: ""
};

export const SubscriptionConfigFields = ({
  billingMode = "one_time",
  subscriptionConfig = DEFAULT_SUBSCRIPTION_CONFIG,
  onBillingModeChange,
  onSubscriptionConfigChange
}) => {
  const cfg = { ...DEFAULT_SUBSCRIPTION_CONFIG, ...(subscriptionConfig || {}) };
  const isSubEnabled = billingMode === "subscription" || billingMode === "both";

  const updateCfg = (field, value) => {
    onSubscriptionConfigChange({
      ...cfg,
      [field]: value
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#2D4A37]/20 bg-[#F4F8F5] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-[#1C3325]" />
          <Label className="text-[13px] font-bold text-[#1C3325]">
            Billing &amp; Auto-Pay Subscription
          </Label>
        </div>
        {cfg.razorpayPlanId && isSubEnabled && (
          <Badge variant="secondary" className="font-mono text-[10px] bg-white text-[#1C3325]">
            {cfg.razorpayPlanId}
          </Badge>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-[12px]">Billing Mode</Label>
        <Select value={billingMode || "one_time"} onValueChange={onBillingModeChange}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Select billing mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="one_time">One-Time Payment Only</SelectItem>
            <SelectItem value="subscription">Subscription Only (Auto-Pay)</SelectItem>
            <SelectItem value="both">Both (One-Time + Subscription Choice)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isSubEnabled && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-[12px]">Price per Cycle (₹) *</Label>
              <Input
                type="number"
                min={1}
                required={isSubEnabled}
                value={cfg.price || ""}
                onChange={(e) => updateCfg("price", Number(e.target.value) || 0)}
                placeholder="e.g. 699"
                className="bg-white font-bold"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-[12px]">Billing Period</Label>
              <Select
                value={cfg.period || "monthly"}
                onValueChange={(val) => updateCfg("period", val)}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-[12px]">Total Cycles</Label>
              <Input
                type="number"
                min={1}
                max={120}
                value={cfg.totalCycles || 12}
                onChange={(e) => updateCfg("totalCycles", Math.max(1, Number(e.target.value) || 12))}
                placeholder="12"
                className="bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-[12px]">Display Label (EN)</Label>
              <Input
                type="text"
                value={cfg.label || ""}
                onChange={(e) => updateCfg("label", e.target.value)}
                placeholder="Monthly Auto-Pay"
                className="bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[12px]">Display Label (KN)</Label>
              <Input
                type="text"
                value={cfg.labelKn || ""}
                onChange={(e) => updateCfg("labelKn", e.target.value)}
                placeholder="ಮಾಸಿಕ ಚಂದಾದಾರಿಕೆ"
                className="bg-white"
              />
            </div>
          </div>

          <p className="text-[11px] text-[#2D4A37]">
            Razorpay Plan is created/synced automatically on save. Changing price or period creates a
            new Razorpay Plan for future subscribers while keeping existing subscribers unchanged.
          </p>
        </div>
      )}
    </div>
  );
};
