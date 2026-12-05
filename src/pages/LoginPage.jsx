import React, { useState } from "react";
import { adminApi } from "@/services/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, AlertTriangle } from "lucide-react";

export const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await adminApi.login(email.trim(), password);
      const token = res.data?.token || res.token;
      const admin = res.data?.admin || res.admin;

      if (!token) {
        throw new Error("Invalid response from server. No token received.");
      }

      localStorage.setItem("shash_admin_token", token);
      if (admin) {
        localStorage.setItem("shash_admin_user", JSON.stringify(admin));
      }

      if (onLoginSuccess) {
        onLoginSuccess(token, admin);
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 text-foreground">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-40">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#E5DFD3] blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#D48C46]/20 blur-3xl" />
      </div>

      <Card className="relative w-full max-w-md rounded-3xl border-[#2D4A37]/15 shadow-2xl z-10 p-2 sm:p-4">
        <CardHeader className="text-center space-y-3 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center text-3xl mx-auto shadow-md">
            🪷
          </div>
          <div>
            <CardTitle className="font-serif text-2xl sm:text-3xl font-extrabold">
              SHASH Studios
            </CardTitle>
            <p className="text-[12px] font-bold text-[#D48C46] uppercase tracking-wider mt-1">
              Admin &amp; Coordinator Portal
            </p>
          </div>
          <CardDescription className="text-[13px]">
            Sign in with your studio credentials to access Mysuru rosters, registrations, and batch analytics.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {errorMessage && (
            <div className="mb-5 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-[12.5px] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="flex-1">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Admin Email</Label>
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shashstudios.com"
                className="h-11 bg-[#FAF8F3]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 bg-[#FAF8F3]"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              size="lg"
              className="w-full mt-2 shadow-lg"
            >
              {isLoading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
