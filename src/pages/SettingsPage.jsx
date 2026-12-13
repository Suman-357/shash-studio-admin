import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Megaphone,
  Phone,
  MapPin,
  Globe,
  Save,
  Loader2,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { adminApi } from "../services/api";

export const SettingsPage = () => {
  const { showToast } = useOutletContext();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["adminSiteSettings"],
    queryFn: adminApi.getSiteSettings
  });

  const [form, setForm] = useState({
    studioName: "",
    whatsappNumber: "",
    email: "",
    address: "",
    mapsUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    autoIncludeSpecialEvents: true,
    announcementsText: ""
  });

  useEffect(() => {
    if (settings) {
      setForm({
        studioName: settings.studioName || "",
        whatsappNumber: settings.whatsappNumber || "",
        email: settings.email || "",
        address: settings.address || "",
        mapsUrl: settings.mapsUrl || "",
        instagramUrl: settings.instagramUrl || "",
        youtubeUrl: settings.youtubeUrl || "",
        autoIncludeSpecialEvents: settings.autoIncludeSpecialEvents ?? true,
        announcementsText: Array.isArray(settings.announcements)
          ? settings.announcements.join("\n")
          : ""
      });
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: adminApi.updateSiteSettings,
    onSuccess: (updated) => {
      queryClient.setQueryData(["adminSiteSettings"], updated);
      showToast?.("Site settings saved! Live website updated.");
    },
    onError: (err) => {
      showToast?.(`Error: ${err.message}`);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const announcements = form.announcementsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    updateMutation.mutate({
      studioName: form.studioName.trim(),
      whatsappNumber: form.whatsappNumber.replace(/[^\d]/g, ""),
      email: form.email.trim(),
      address: form.address.trim(),
      mapsUrl: form.mapsUrl.trim(),
      instagramUrl: form.instagramUrl.trim(),
      youtubeUrl: form.youtubeUrl.trim(),
      autoIncludeSpecialEvents: Boolean(form.autoIncludeSpecialEvents),
      announcements
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading site settings...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-primary">
            Site Settings &amp; Announcements
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Control the live top announcement scroller, studio contact info, and social links without editing code.
          </p>
        </div>

        <Button
          type="submit"
          disabled={updateMutation.isPending}
          className="bg-[#1C3325] hover:bg-[#14261B] text-white font-semibold"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </div>

      {/* Top Announcement Scroller Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Megaphone className="h-5 w-5 text-[#C26D38]" />
              Top Announcement Scroller
            </CardTitle>
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" /> Live Marquee
            </Badge>
          </div>
          <CardDescription>
            Each line appears as an announcement in the top scrolling bar on the student website.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#E2DDD2] bg-[#FAF8F4] p-3.5">
            <input
              id="autoIncludeSpecialEvents"
              type="checkbox"
              checked={form.autoIncludeSpecialEvents}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  autoIncludeSpecialEvents: e.target.checked
                }))
              }
              className="mt-1 h-4 w-4 rounded border-gray-300 accent-[#1C3325]"
            />
            <div className="space-y-0.5">
              <Label
                htmlFor="autoIncludeSpecialEvents"
                className="text-[13.5px] font-semibold text-[#1C3325] cursor-pointer"
              >
                Automatically prepend active Special Events to the top scroller
              </Label>
              <p className="text-[12px] text-muted-foreground">
                When enabled, any active Special Event you create or update automatically scrolls at the front of the banner with its title, price, and start date.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="announcementsText">Custom Announcement Messages (one per line)</Label>
            <Textarea
              id="announcementsText"
              rows={5}
              value={form.announcementsText}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, announcementsText: e.target.value }))
              }
              placeholder="✨ New Batch Open: Register now!&#10;🧘‍♂️ Daily Online Yoga — Morning & Evening Batches"
              className="font-sans text-[13.5px] leading-relaxed"
            />
            <p className="text-[11.5px] text-muted-foreground">
              Tip: You can include emojis like 🔥, ✨, 🧘‍♀️, or 🎉 to highlight key updates.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Contact & Studio Location Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Phone className="h-5 w-5 text-[#1C3325]" />
            Studio Contact &amp; Location
          </CardTitle>
          <CardDescription>
            Displayed in the website top bar, Contact section, and Footer.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="studioName">Studio Name</Label>
            <Input
              id="studioName"
              value={form.studioName}
              onChange={(e) => setForm((prev) => ({ ...prev, studioName: e.target.value }))}
              placeholder="SHASH Studios"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsappNumber">WhatsApp Number (with country code, digits only)</Label>
            <Input
              id="whatsappNumber"
              value={form.whatsappNumber}
              onChange={(e) => setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
              placeholder="917676405895"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Official Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="shashstudios@gmail.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mapsUrl" className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
              Google Maps Link
            </Label>
            <Input
              id="mapsUrl"
              value={form.mapsUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, mapsUrl: e.target.value }))}
              placeholder="https://maps.google.com/?q=..."
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Studio Address</Label>
            <Textarea
              id="address"
              rows={2}
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="#1932, Akbar Road, O.K. Street, Mandi Mohalla, Mysore - 570001"
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Links Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Globe className="h-5 w-5 text-[#1C3325]" />
            Social Media Links
          </CardTitle>
          <CardDescription>
            Connected to the Footer and social icons on the student website.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="instagramUrl">Instagram URL</Label>
            <Input
              id="instagramUrl"
              value={form.instagramUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, instagramUrl: e.target.value }))}
              placeholder="https://www.instagram.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="youtubeUrl">YouTube URL</Label>
            <Input
              id="youtubeUrl"
              value={form.youtubeUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, youtubeUrl: e.target.value }))}
              placeholder="https://www.youtube.com/..."
            />
          </div>
        </CardContent>
      </Card>

      {updateMutation.isSuccess && (
        <div className="flex items-center gap-2 text-[13px] font-medium text-[#0E6848]">
          <CheckCircle2 className="h-4 w-4" />
          Changes are live on the student website.
        </div>
      )}
    </form>
  );
};
