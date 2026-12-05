import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

/**
 * Radix UI / shadcn-powered Select wrapper
 * Preserves the { options, value, onChange({ target: { value } }) } API
 * while providing full Radix accessibility, portal positioning, and keyboard nav.
 */
export const CustomSelect = ({
  options = [],
  value,
  onChange,
  placeholder = "Select an option...",
  className = "",
  disabled = false,
  id
}) => {
  const normalizedOptions = options
    .map((opt) => {
      if (typeof opt === "string") {
        return { value: opt, label: opt };
      }
      return {
        value: String(opt.value ?? opt.slug ?? opt.id ?? ""),
        label: opt.label ?? opt.name ?? "",
        labelKn: opt.labelKn ?? opt.nameKn,
        emoji: opt.emoji
      };
    })
    .filter((opt) => opt.value !== "");

  const currentVal = value !== undefined && value !== null ? String(value) : "";

  return (
    <Select
      value={currentVal}
      disabled={disabled}
      onValueChange={(nextVal) => {
        if (onChange) {
          onChange({ target: { value: nextVal, name: id } });
        }
      }}
    >
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {normalizedOptions.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            <span className="inline-flex items-center gap-1.5">
              {opt.emoji && <span>{opt.emoji}</span>}
              <span>{opt.label}</span>
              {opt.labelKn && (
                <span className="text-[11px] text-muted-foreground">({opt.labelKn})</span>
              )}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
