export type AuthUser = {
  id: string;
  organizationId: string;
  email: string;
  displayName: string;
  role: "Admin" | "Viewer" | string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  expiresAtUtc: string;
  user: AuthUser;
};
