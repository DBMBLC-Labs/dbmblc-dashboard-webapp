import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type { AuthUser, LoginRequest, LoginResponse } from "./types";

export const AUTH_LOGIN_ENDPOINT = "/api/auth/login";
export const AUTH_INITIALIZE_ADMIN_ENDPOINT = "/api/auth/initialize-admin";
export const AUTH_CURRENT_USER_ENDPOINT = "/api/auth/me";

const staticUser: AuthUser = {
  id: "00000000-0000-0000-0000-000000000001",
  organizationId: "00000000-0000-0000-0000-000000000002",
  email: "admin@dbmblc.com",
  displayName: "Admin",
  role: "Admin",
};

export async function login(request: LoginRequest) {
  if (!isApiEnabled()) {
    return createStaticSession(request.email);
  }

  const response = await apiClient.post<LoginResponse>(AUTH_LOGIN_ENDPOINT, request);

  return response.data;
}

export async function initializeAdminAccess() {
  if (!isApiEnabled()) {
    return createStaticSession(staticUser.email);
  }

  const response = await apiClient.post<LoginResponse>(
    AUTH_INITIALIZE_ADMIN_ENDPOINT
  );

  return response.data;
}

export async function getCurrentUser() {
  if (!isApiEnabled()) {
    return staticUser;
  }

  const response = await apiClient.get<AuthUser>(AUTH_CURRENT_USER_ENDPOINT);

  return response.data;
}

function createStaticSession(email: string): LoginResponse {
  return {
    accessToken: "static-dashboard-demo-token",
    expiresAtUtc: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    user: {
      ...staticUser,
      email: email.trim().toLowerCase() || staticUser.email,
    },
  };
}
