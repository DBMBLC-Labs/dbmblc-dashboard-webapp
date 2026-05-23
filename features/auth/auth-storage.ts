import type { AuthUser, LoginResponse } from "./types";
import { isApiEnabled } from "@/lib/api/runtime-config";

const accessTokenKey = "access_token";
const authUserKey = "auth_user";

export function saveSession(session: LoginResponse) {
  localStorage.setItem(accessTokenKey, session.accessToken);
  localStorage.setItem(authUserKey, JSON.stringify(session.user));
}

export function clearSession() {
  localStorage.removeItem(accessTokenKey);
  localStorage.removeItem(authUserKey);
}

export function getAccessToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(accessTokenKey);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") {
    return null;
  }

  const value = localStorage.getItem(authUserKey);

  if (!value) {
    return null;
  }

  try {
    const user = JSON.parse(value) as AuthUser;

    if (!isApiEnabled()) {
      return {
        ...user,
        displayName: "Admin",
        role: "Admin",
      };
    }

    return user;
  } catch {
    clearSession();
    return null;
  }
}
