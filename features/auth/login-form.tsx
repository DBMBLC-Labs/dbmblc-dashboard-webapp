"use client";

import { useRouter } from "next/navigation";
import axios from "axios";
import { FormEvent, useState } from "react";
import { Loader2, LogIn, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isApiEnabled } from "@/lib/api/runtime-config";
import { saveSession } from "./auth-storage";
import { initializeAdminAccess, login } from "./auth-service";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const isLoading = isSubmitting || isInitializing;
  const apiEnabled = isApiEnabled();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const session = await login({ email, password });
      saveSession(session);
      toast.success(`Welcome back, ${session.user.displayName}`);
      router.replace("/dashboard");
    } catch (error) {
      toast.error(getAuthErrorMessage(error, "Invalid email or password."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleInitializeAdminAccess() {
    setIsInitializing(true);

    try {
      const session = await initializeAdminAccess();
      saveSession(session);
      toast.success(apiEnabled ? "Admin access initialized" : "Access granted");
      router.replace("/dashboard");
    } catch (error) {
      toast.error(
        getAuthErrorMessage(error, "Initial admin access could not be initialized.")
      );
    } finally {
      setIsInitializing(false);
    }
  }

  return (
    <form className="relative space-y-4" onSubmit={handleSubmit} aria-busy={isLoading}>
      {isLoading ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-md border bg-card px-4 py-3 text-sm font-medium shadow-sm">
            <Loader2 className="size-4 animate-spin text-primary" />
            {isInitializing ? "Initializing access..." : "Signing in..."}
          </div>
        </div>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@company.com"
          autoComplete="email"
          disabled={isLoading}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          disabled={isLoading}
          required
        />
      </div>
      <Button className="w-full gap-2" type="submit" disabled={isLoading}>
        {isSubmitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <LogIn className="size-4" />
        )}
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
      <Button
        className="w-full gap-2"
        type="button"
        variant="outline"
        onClick={handleInitializeAdminAccess}
        disabled={isLoading}
      >
        {isInitializing ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Sparkles className="size-4" />
        )}
        {isInitializing
          ? apiEnabled
            ? "Initializing..."
            : "Opening..."
          : apiEnabled
            ? "Initialize admin access"
            : "Enter dashboard"}
      </Button>
    </form>
  );
}

function getAuthErrorMessage(error: unknown, fallbackMessage: string) {
  if (!axios.isAxiosError(error)) {
    return fallbackMessage;
  }

  const message = error.response?.data?.message;

  if (typeof message === "string" && message.trim().length > 0) {
    return message;
  }

  if (!error.response) {
    return "Unable to reach the API. Check the configured API URL and backend HTTPS certificate.";
  }

  return fallbackMessage;
}
