import React, { useRef, useState } from "react";
import { Upload, Loader2, Image as ImageIcon, CheckCircle2, AlertCircle } from "lucide-react";
import { adminApi } from "../../services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Reusable shadcn/ui Image Upload Field backed by Cloudflare R2 (/api/v1/uploads/image).
 * Supports both direct file upload to R2 and pasting an existing URL / local asset preset.
 */
export const ImageUploadField = ({
  label = "Photo",
  value = "",
  onChange,
  folder = "general",
  placeholder = "https://pub-xxx.r2.dev/... or upload a photo",
  previewSrc,
  compact = false,
  required = false
}) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedOk, setUploadedOk] = useState(false);

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploadedOk(false);

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image must be smaller than 8 MB.");
      return;
    }

    setUploading(true);
    try {
      const result = await adminApi.uploadImage(file, folder);
      if (result?.url) {
        onChange(result.url);
        setUploadedOk(true);
        setTimeout(() => setUploadedOk(false), 3000);
      }
    } catch (err) {
      setError(err?.message || "Upload failed. Check Cloudflare R2 settings in backend/.env.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const resolvedPreview = previewSrc || (/^https?:\/\//i.test(value) ? value : "");

  return (
    <div className="space-y-1.5">
      {label && <Label>{label}</Label>}

      <div className="flex items-center gap-2.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFileSelected}
          className="hidden"
        />

        <Button
          type="button"
          variant="secondary"
          size={compact ? "sm" : "default"}
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 border border-border"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : uploadedOk ? (
            <CheckCircle2 className="h-4 w-4 text-[#0E6848]" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span>{uploading ? "Uploading..." : uploadedOk ? "Uploaded" : "Upload Photo"}</span>
        </Button>

        <Input
          type="text"
          required={required}
          value={value}
          onChange={(e) => {
            setError("");
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className={`flex-1 font-mono ${compact ? "h-9 text-[12px]" : "text-[12.5px]"}`}
        />

        {!compact && (
          <div className="w-12 h-12 rounded-xl border border-border overflow-hidden bg-secondary/40 shrink-0 flex items-center justify-center">
            {resolvedPreview ? (
              <img
                src={resolvedPreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="text-[11.5px] font-semibold text-destructive flex items-center gap-1">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
